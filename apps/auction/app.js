// The Auction House — reads the Vickrey realm live from the Onyx testnet RPC
// and renders it. No build step, no dependencies. Realms are immutable, so the
// markdown shapes parsed below are stable per deployment.

const RPC = "https://rpc.onyx.testnets.gno.land:443";
const REALM =
  "gno.land/r/g1jntjtn86cve7uxwjaq0zx09ly3m5yzswgs62vq/auctionhouse3";
const REALM_URL =
  "https://onyx.testnets.gno.land/r/" + REALM.slice("gno.land/r/".length);

// Fallback snapshot (captured 2026-12-09, height 1739019) so the page never
// looks broken if the RPC is unreachable; the footer says when this is used.
const SNAPSHOT = {
  height: 1739019,
  auctions: [
    {
      id: 1,
      description:
        "Real task: photograph the last leaf on the Ridley Road plane tree (London E8) before it falls. Sealed bids; lowest wins the second price.",
      phase: "commit",
      escrow: 3000000,
      depositMin: 100000,
      commitEnd: 2238857,
      revealEnd: 2239857,
      bids: [],
      settlement: null,
    },
    {
      id: 2,
      description:
        "Photograph the winter hellebore in the Dalston churchyard before it seeds",
      phase: "settled",
      escrow: 4000000,
      depositMin: 1000000,
      commitEnd: 1738998,
      revealEnd: 1739013,
      bids: [
        {
          bidder: "g16pels3jg3na9rxvskklj3ngqj7alctay7jq3q9",
          amount: 3500000,
          deposit: 1000000,
        },
        {
          bidder: "g1c4sx9e7ld6szardewwvz6s7c8a9jquggtcvjgz",
          amount: 2500000,
          deposit: 1000000,
        },
        {
          bidder: "g1g6g47r5ryt4cpp2qgkdmsk8nk78zvng36v67lx",
          amount: 1500000,
          deposit: 1000000,
        },
      ],
      settlement: {
        winner: "g1g6g47r5ryt4cpp2qgkdmsk8nk78zvng36v67lx",
        paid: 2500000,
        forfeited: 0,
        refunded: 1500000,
      },
    },
  ],
};

// --- RPC -------------------------------------------------------------------

function b64(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  for (const byte of bytes) bin += String.fromCharCode(byte);
  return btoa(bin);
}

function b64decode(str) {
  const bin = atob(str);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

async function qeval(expr) {
  const res = await fetch(RPC, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "abci_query",
      params: { path: "vm/qeval", data: b64(REALM + "." + expr) },
    }),
  });
  if (!res.ok) throw new Error("RPC " + res.status);
  const json = await res.json();
  const base = json?.result?.response?.ResponseBase;
  if (!base) throw new Error("bad RPC response");
  if (base.Error)
    throw new Error(
      "query error: " + (base.Error.message || JSON.stringify(base.Error)),
    );
  return b64decode(base.Data || "");
}

// Response frames look like `("commit" string)`; pull the last quoted value
// and decode Go-style escapes (the markdown arrives with literal \n).
function unwrap(raw) {
  const m = raw.match(/\((.*?)\)\s*$/s);
  if (!m) return raw.trim();
  const q = m[1].match(/"((?:[^"\\]|\\.)*)"\s+\w+$/);
  if (!q) return m[1].trim();
  return q[1].replace(
    /\\(.)/gs,
    (_, c) => ({ n: "\n", t: "\t", r: "\r", '"': '"', "\\": "\\" })[c] ?? c,
  );
}

// --- Markdown detail parsing (our own Render output) ------------------------

function parseDetail(md, id) {
  const out = { id, bids: [], settlement: null, phase: "commit" };
  const desc = md.match(new RegExp("^# Auction #" + id + " — (.*)$", "m"));
  // The realm escapes markdown specials; display the human text (we re-escape
  // for HTML below).
  out.description = desc ? desc[1].replace(/\\(.)/g, "$1") : "";
  const phase = md.match(/^\*\*([a-z]+)\*\* — /m);
  if (phase) out.phase = phase[1];
  const escrow = md.match(/\| Payout ceiling \| ([\d.]+) GNOT \|/);
  if (escrow) out.escrow = Math.round(parseFloat(escrow[1]) * 1e6);
  const bond = md.match(/\| Minimum bond \| ([\d.]+) GNOT \|/);
  if (bond) out.depositMin = Math.round(parseFloat(bond[1]) * 1e6);
  const commitEnd = md.match(/\| Commits close at \| height (\d+) \|/);
  if (commitEnd) out.commitEnd = Number(commitEnd[1]);
  const revealEnd = md.match(/\| Reveals close at \| height (\d+)/);
  if (revealEnd) out.revealEnd = Number(revealEnd[1]);

  const bidRe =
    /^\| `([a-z0-9]+)` \| `([0-9a-f]+)…` \| ([\d.]+) GNOT \| (revealed ([\d.]+) GNOT|silent) \|$/gm;
  let m;
  while ((m = bidRe.exec(md))) {
    out.bids.push({
      bidder: m[1],
      commitment: m[2],
      deposit: Math.round(parseFloat(m[3]) * 1e6),
      amount: m[5] ? Math.round(parseFloat(m[5]) * 1e6) : null,
    });
  }

  const settled = md.match(/Winner `([a-z0-9]+)` paid \*\*([\d.]+) GNOT\*\*/);
  if (settled) {
    out.settlement = {
      winner: settled[1],
      paid: Math.round(parseFloat(settled[2]) * 1e6),
      forfeited: 0,
      refunded: 0,
    };
  } else if (/Settled by rule — no winner/.test(md)) {
    out.settlement = { winner: "", paid: 0, forfeited: 0, refunded: 0 };
  }
  const forfeited = md.match(/Forfeited bonds: ([\d.]+) GNOT/);
  if (forfeited && out.settlement)
    out.settlement.forfeited = Math.round(parseFloat(forfeited[1]) * 1e6);
  const refunded = md.match(/escrow refunded to sponsor: ([\d.]+) GNOT/);
  if (refunded && out.settlement)
    out.settlement.refunded = Math.round(parseFloat(refunded[1]) * 1e6);
  return out;
}

// --- Loading ----------------------------------------------------------------

async function loadLive() {
  const count = parseInt(unwrap(await qeval("Count()")), 10);
  const auctions = [];
  for (let id = 1; id <= count; id++) {
    const md = unwrap(await qeval('Render("' + id + '")'));
    auctions.push(parseDetail(md, id));
  }
  return { auctions, live: true };
}

// --- Rendering --------------------------------------------------------------

const gnot = (u) => {
  if (!u && u !== 0) return "—";
  const whole = Math.floor(u / 1e6);
  const frac = u % 1e6;
  return frac === 0
    ? `${whole} GNOT`
    : `${whole}.${String(frac).padStart(6, "0").replace(/0+$/, "")} GNOT`;
};
const short = (a) => (a ? a.slice(0, 7) + "…" + a.slice(-4) : "—");
const phaseLabel = (p) =>
  ({
    commit: "sealed — bids are secrets",
    reveal: "cracked — reveals only",
    closing: "closing — awaiting settlement",
    settled: "settled — paid by rule",
  })[p] || p;
const phaseTagClass = (p) =>
  p === "settled" ? "mint" : p === "closing" ? "pencil" : "wax";

let LIVE = [];

function renderLive(state) {
  const body = document.getElementById("live-body");
  const tag = document.getElementById("live-tag");
  const auctions = state.auctions;
  LIVE = auctions;

  const liveAuction = auctions.find(
    (a) => a.phase === "commit" || a.phase === "reveal",
  );
  tag.textContent = liveAuction
    ? phaseLabel(liveAuction.phase)
    : "no auction open";
  tag.className =
    "tag " + (liveAuction ? phaseTagClass(liveAuction.phase) : "pencil");

  if (!liveAuction) {
    body.innerHTML = `<p class="muted">No auction is open right now. The receipts below are settled by rule — the next task opens at the sponsor's word.</p>`;
    return;
  }
  const sealed = liveAuction.bids.length;
  body.innerHTML = `
    <div class="auction-card">
      <div>
        <h3>${escapeHtml(liveAuction.description)}</h3>
        <p class="muted small">Auction #${liveAuction.id} · ${phaseLabel(liveAuction.phase)}</p>
      </div>
      <div class="auction-meta">
        <span>ceiling <b>${gnot(liveAuction.escrow)}</b></span>
        <span>min bond <b>${gnot(liveAuction.depositMin)}</b></span>
        <span>sealed <b>${sealed}</b></span>
        <span>${liveAuction.phase === "commit" ? "commits close at" : "reveals close at"} <b>height ${liveAuction.phase === "commit" ? liveAuction.commitEnd : liveAuction.revealEnd}</b></span>
      </div>
      <div class="hero-actions" style="margin-top:2px">
        <a class="btn primary" href="${REALM_URL}:${liveAuction.id}" target="_blank" rel="noreferrer">Bid via gnoweb ↗</a>
        <a class="btn ghost" href="#howto">How to seal a bid</a>
      </div>
    </div>`;
}

function renderReceipts(state) {
  const body = document.getElementById("receipts-body");
  const tag = document.getElementById("receipts-tag");
  const settled = state.auctions.filter((a) => a.settlement);
  tag.textContent = `${settled.length} settled`;
  if (!settled.length) {
    body.innerHTML = `<p class="muted">Nothing settled yet.</p>`;
    return;
  }
  body.innerHTML = settled
    .sort((a, b) => b.id - a.id)
    .map((a) => {
      const s = a.settlement;
      const amounts = a.bids
        .map((b) => b.amount)
        .filter((x) => x !== null)
        .sort((x, y) => x - y);
      const second = amounts.length > 1 ? amounts[1] : null;
      return `<div class="receipt-card">
        <h3>${escapeHtml(a.description)}</h3>
        <div class="lines">
          <span>auction <b>#${a.id}</b> · ceiling ${gnot(a.escrow)}</span>
          <span>winner <b>${s.winner ? short(s.winner) : "none"}</b></span>
          <span>paid <b>${gnot(s.paid)}</b>${s.paid && second ? " — the second price" : ""}</span>
          <span>forfeited ${gnot(s.forfeited)} · refunded ${gnot(s.refunded)}</span>
        </div>
        <p style="margin:10px 0 0"><a href="${REALM_URL}:${a.id}" target="_blank" rel="noreferrer">open the receipt ↗</a></p>
      </div>`;
    })
    .join("");
}

function escapeHtml(s) {
  return String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}

// --- Activity, counted from the realm's own state ---------------------------

function renderStats(state) {
  const auctions = state.auctions || [];
  const settled = auctions.filter((a) => a.settlement);
  const bids = auctions.reduce((n, a) => n + (a.bids ? a.bids.length : 0), 0);
  const paid = settled.reduce((n, a) => n + (a.settlement.paid || 0), 0);
  const bidders = new Set();
  for (const a of auctions)
    for (const b of a.bids || []) if (b.bidder) bidders.add(b.bidder);

  document.getElementById("stat-settled").textContent = settled.length;
  document.getElementById("stat-bids").textContent = bids;
  document.getElementById("stat-paid").textContent = paid
    ? gnot(paid).replace(" GNOT", "")
    : "0";
  document.getElementById("stat-bidders").textContent = bidders.size;

  const how =
    "Counted from this realm's state over the public RPC — no indexer, no operator number.";
  const who = state.live
    ? " Every bidder so far is one of the realm's own testnet accounts; no external participant has bid yet."
    : ` Shown from the ${SNAPSHOT.height} snapshot because the RPC was unreachable; the live realm is ${REALM_URL}.`;
  document.getElementById("stats-note").textContent = how + who;
}

// --- Ceremony ---------------------------------------------------------------

let ceremony = null;

function pickCeremonyAuction(auctions) {
  const settled = auctions.filter(
    (a) => a.settlement && a.bids.length > 1 && a.bids.every((b) => b.amount),
  );
  return settled.sort((a, b) => b.id - a.id)[0] || null;
}

function renderCeremony(auction) {
  ceremony = auction;
  const source = document.getElementById("ceremony-source");
  const task = document.getElementById("ceremony-task");
  if (!auction) {
    source.textContent = "no settled auction yet";
    source.className = "tag pencil";
    task.textContent = "The ceremony appears once an auction is settled.";
    return;
  }
  source.textContent = `auction #${auction.id} · settled on chain`;
  source.className = "tag mint";
  task.textContent = auction.description;

  const tiles = [...document.querySelectorAll(".seal-tile")];
  const bids = [...auction.bids].sort((a, b) => (a.bidder < b.bidder ? -1 : 1));
  tiles.forEach((tile, i) => {
    tile.classList.remove("cracked", "winner");
    tile.querySelector(".addr").textContent = bids[i]
      ? short(bids[i].bidder)
      : "—";
    tile.querySelector(".price").textContent = "sealed";
    tile.style.display = bids[i] ? "" : "none";
  });
  document.getElementById("receipt").innerHTML = "";
}

let cracking = false;
async function crackTheWax() {
  if (cracking || !ceremony) return;
  cracking = true;
  const btn = document.getElementById("crack");
  btn.disabled = true;
  const tiles = [...document.querySelectorAll(".seal-tile")].filter(
    (t) => t.style.display !== "none",
  );
  const bids = [...ceremony.bids].sort((a, b) =>
    a.bidder < b.bidder ? -1 : 1,
  );

  for (let i = 0; i < tiles.length; i++) {
    await sleep(420);
    tiles[i].classList.add("cracked");
    tiles[i].querySelector(".price").textContent = gnot(bids[i].amount);
  }
  await sleep(650);

  const lowest = bids.reduce(
    (min, b) => (b.amount < min.amount ? b : min),
    bids[0],
  );
  const sorted = [...bids].sort((a, b) => a.amount - b.amount);
  const secondPrice = sorted[1].amount;
  const winnerTile = tiles[bids.indexOf(lowest)];
  winnerTile.classList.add("winner");

  const receipt = document.getElementById("receipt");
  receipt.innerHTML = `
    <span class="stamp">settled</span>
    <strong>${short(lowest.bidder)}</strong> bid ${gnot(lowest.amount)} — the lowest — and is paid
    <strong>${gnot(secondPrice)}</strong>, the second price.
    ${bids.length === 2 ? "One other bid stood above it." : "The other bids stood above it."}
    Bonds returned; the sponsor got the rest of the ceiling back.`;
  cracking = false;
  btn.disabled = false;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// --- Boot -------------------------------------------------------------------

async function boot() {
  document.getElementById("crack").addEventListener("click", crackTheWax);
  document.getElementById("reset").addEventListener("click", () => {
    if (ceremony) renderCeremony(ceremony);
  });

  let state = null;
  try {
    state = await loadLive();
    document.getElementById("snapshot-note").textContent =
      "Read live from the Onyx testnet RPC.";
  } catch (err) {
    state = { auctions: SNAPSHOT.auctions, live: false };
    document.getElementById("snapshot-note").textContent =
      `Snapshot fallback (height ${SNAPSHOT.height}) — the RPC was unreachable from this browser. ` +
      `Live realm: ${REALM_URL}`;
    console.warn("falling back to snapshot:", err);
  }

  renderLive(state);
  renderReceipts(state);
  renderStats(state);
  renderCeremony(pickCeremonyAuction(state.auctions));

  document.getElementById("height-label").textContent = state.live
    ? "· read live from the chain"
    : "· snapshot fallback";
}

boot();

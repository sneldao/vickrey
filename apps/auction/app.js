// The Auction House — reads the Vickrey realm live from the Onyx testnet RPC
// and renders it. No build step, no dependencies. Realms are immutable, so the
// markdown shapes parsed below are stable per deployment.

const RPC = "https://rpc.onyx.testnets.gno.land:443";
// Second endpoint tried only if the first is unreachable; the page used to drop
// to the snapshot whenever the Onyx RPC blipped.
const RPCS = [RPC, "https://rpc.latest.testnets.gno.land:443"];
const REALM =
  "gno.land/r/g1jntjtn86cve7uxwjaq0zx09ly3m5yzswgs62vq/auctionhouse3";
const REALM_URL =
  "https://onyx.testnets.gno.land/r/" + REALM.slice("gno.land/r/".length);
const CHAIN_ID = "onyx-1";
const CHAIN_NAME = "Gno.land Onyx testnet";
const GAS_FEE_UGNOT = 1000000n;
const STORAGE_RESERVE_UGNOT = 500000n;

// Fallback snapshot, regenerated from the live realm (height 1805368) so the
// page never looks broken if the RPC is unreachable; the footer says when this
// is used. Rebuild it with the same Render() parser when the chain moves on.
const SNAPSHOT = {
  height: 1805368,
  auctions: [
    {
      id: 1,
      description:
        "Real task: photograph the last leaf on the Ridley Road plane tree (London E8) before it falls. Sealed bids; lowest wins the second price.",
      phase: "commit",
      escrow: 3000000,
      depositMin: 100000,
      commitEnd: 2238981,
      revealEnd: 2239981,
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
          commitment: "bba6a018724d",
          deposit: 1000000,
          amount: 3500000,
        },
        {
          bidder: "g1c4sx9e7ld6szardewwvz6s7c8a9jquggtcvjgz",
          commitment: "0fba7a6b5d89",
          deposit: 1000000,
          amount: 2500000,
        },
        {
          bidder: "g1g6g47r5ryt4cpp2qgkdmsk8nk78zvng36v67lx",
          commitment: "468478d471db",
          deposit: 1000000,
          amount: 1500000,
        },
      ],
      settlement: {
        winner: "g1g6g47r5ryt4cpp2qgkdmsk8nk78zvng36v67lx",
        paid: 2500000,
        forfeited: 0,
        refunded: 1500000,
      },
    },
    {
      id: 3,
      description:
        "Real task: photograph the frost on the Hackney Marshes pitch at first light. Sealed bids; lowest wins the second price.",
      phase: "settled",
      escrow: 3000000,
      depositMin: 200000,
      commitEnd: 1805303,
      revealEnd: 1805343,
      bids: [
        {
          bidder: "g16y0uststugaaut0ps45zdzysag82zu8ptp0qh3",
          commitment: "860144a1a711",
          deposit: 300000,
          amount: 1200000,
        },
        {
          bidder: "g1g6ecn5xls7rnu03avmvl56sml4gr6q3047qg9e",
          commitment: "4dc2cce57ff7",
          deposit: 300000,
          amount: 2500000,
        },
      ],
      settlement: {
        winner: "g16y0uststugaaut0ps45zdzysag82zu8ptp0qh3",
        paid: 2500000,
        forfeited: 0,
        refunded: 500000,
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

let liveRpc = null;

async function postRpc(path, data) {
  const body = JSON.stringify({
    jsonrpc: "2.0",
    id: 1,
    method: "abci_query",
    params: { path, data },
  });
  let lastErr = null;
  // Try the last endpoint that worked first, then the rest. The testnet RPC
  // has been intermittently unreachable; a dead host should not drop the page
  // to the snapshot while another is live.
  for (const endpoint of [...new Set([liveRpc, ...RPCS].filter(Boolean))]) {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) throw new Error("RPC " + res.status);
      const json = await res.json();
      const base = json?.result?.response?.ResponseBase;
      if (!base) throw new Error("bad RPC response");
      if (base.Error)
        throw new Error(
          "query error: " + (base.Error.message || JSON.stringify(base.Error)),
        );
      liveRpc = endpoint;
      return base;
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error("RPC unreachable");
}

async function qeval(expr) {
  const base = await postRpc("vm/qeval", b64(REALM + "." + expr));
  return b64decode(base.Data || "");
}

async function balanceOf(addr) {
  const base = await postRpc(`bank/balances/${addr}`, "");
  const text = base.Data ? b64decode(base.Data) : "";
  const m = text.match(/(\d+)ugnot/);
  return m ? BigInt(m[1]) : 0n;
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

  const liveAuction =
    auctions.find((a) => a.phase === "closing") ||
    auctions.find((a) => a.phase === "commit" || a.phase === "reveal");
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
  // The freshest settled receipt, so the page can point at money that actually
  // moved without hardcoding anything: if it is newer than the open auction,
  // quote its real numbers.
  const newestSettled = auctions
    .filter((a) => a.settlement)
    .sort((a, b) => b.id - a.id)[0];
  const justSettled =
    newestSettled && newestSettled.id > liveAuction.id ? newestSettled : null;
  const winnerBid = justSettled
    ? justSettled.bids
        .map((b) => b.amount)
        .filter((x) => x !== null)
        .sort((x, y) => x - y)[0]
    : null;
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
        ${liveAuction.phase === "closing" ? `<button class="btn primary" type="button" data-settle-id="${liveAuction.id}">Settle auction with Adena</button>` : `<a class="btn primary" href="#bid">Place a sealed bid</a>`}
        <a class="btn ghost" href="${REALM_URL}:${liveAuction.id}" target="_blank" rel="noreferrer">Open the realm ↗</a>
      </div>
      ${sealed === 0 ? `<p class="muted small" style="margin:10px 0 0">No seal yet — be the first address outside this realm to put the rule to the test.</p>` : ""}
      ${
        justSettled
          ? `<p class="muted small" style="margin:10px 0 0">Auction #${justSettled.id} just settled: a ${gnot(winnerBid)} bid won and was paid <b>${gnot(justSettled.settlement.paid)}</b> — the second price. <a href="#receipts">See the receipt</a>.</p>`
          : ""
      }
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
    ? " Three rounds, six addresses: the newest was opened, sealed and settled entirely by addresses generated for it — funded from our own testnet account, so it proves access rather than independence."
    : ` Shown from the ${SNAPSHOT.height} snapshot because the RPC was unreachable; the live realm is ${REALM_URL}.`;
  document.getElementById("stats-note").textContent = how + who;
}

let account = null;
let accountBalance = null;
let onboardSeq = 0;

function adenaWallet() {
  if (!window.adena)
    throw new Error(
      "Adena wallet not found. Install it from adena.app, then reload this page.",
    );
  return window.adena;
}

async function ensureAdenaNetwork(w) {
  const first = await w.GetNetwork();
  if (first?.type === "WALLET_LOCKED")
    throw new Error("Adena is locked. Unlock it, then try again.");
  if (first?.data?.chainId !== CHAIN_ID) {
    const switched = await w.SwitchNetwork(CHAIN_ID);
    if (switched?.status !== "success") {
      await w.AddNetwork({
        chainId: CHAIN_ID,
        chainName: CHAIN_NAME,
        rpcUrl: RPC,
      });
      await w.SwitchNetwork(CHAIN_ID);
    }
    const net = (await w.GetNetwork())?.data;
    if (net?.chainId !== CHAIN_ID)
      throw new Error(
        `Switch Adena to ${CHAIN_ID} first; it is on ${net?.chainId || "an unknown network"}.`,
      );
  }
  account = (await w.GetAccount()).data;
  await refreshAccountBalance().catch(() => {
    accountBalance = null;
  });
  updateWalletUI();
  return account;
}

async function connectWallet() {
  const w = adenaWallet();
  await w.AddEstablish("The Auction House");
  return ensureAdenaNetwork(w);
}

async function refreshAccountBalance() {
  if (!account?.address) return null;
  accountBalance = await balanceOf(account.address);
  return accountBalance;
}

function updateWalletUI() {
  const btn = el("connect-wallet");
  const who = el("wallet-who");
  if (!btn || !who) return;
  if (account?.address) {
    btn.textContent = "Connected";
    who.textContent = `${short(account.address)} · ${CHAIN_ID}`;
  } else {
    btn.textContent = window.adena ? "Connect Adena" : "Get Adena";
    who.textContent = "";
  }
  updateActionButtons();
}

function openAdenaInstall() {
  window.open("https://adena.app", "_blank", "noopener");
}

function setTxStatus(text, kind = "") {
  const out = el("tx-status");
  out.hidden = false;
  out.textContent = text;
  out.className = `tx-status ${kind}`.trim();
}

async function signRealmCall(func, args, sendUgnot, label) {
  if (account?.address) await ensureAdenaNetwork(adenaWallet());
  else await connectWallet();
  const send = BigInt(sendUgnot || 0);
  if (send > 0n) {
    const bal = await refreshAccountBalance().catch(() => null);
    const required = send + GAS_FEE_UGNOT + STORAGE_RESERVE_UGNOT;
    if (bal !== null && bal < required)
      throw new Error(
        `Not enough test GNOT for ${label}: the payment plus gas and a conservative storage allowance is about ${gnot(Number(required))}. Use the faucet, then try again.`,
      );
  }
  const w = adenaWallet();
  setTxStatus(`Sign “${label}” in Adena…`);
  const res = await w.DoContract({
    messages: [
      {
        type: "/vm.m_call",
        value: {
          caller: account.address,
          send: send ? `${send}ugnot` : "",
          pkg_path: REALM,
          func,
          args: args.map(String),
        },
      },
    ],
    gasFee: Number(GAS_FEE_UGNOT),
    gasWanted: 30000000,
    memo: "vickrey auction house",
  });
  if (res?.status !== "success")
    throw new Error(res.message || res.data?.message || "Transaction rejected");
  setTxStatus(`${label} broadcast. Refreshing the chain state…`, "good");
  setTimeout(() => refreshAuctionState({ fallback: false }), 2500);
  return res.data;
}

function onboardStoreGet(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function onboardStoreSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

async function drawOnboard() {
  const box = el("onboard");
  if (!box) return;
  const seq = ++onboardSeq;
  if (onboardStoreGet("vickrey.onboard.hidden", false)) {
    box.hidden = true;
    return;
  }
  const hasAdena = !!window.adena;
  let funded = false;
  if (account?.address) {
    const bal = await refreshAccountBalance().catch(() => null);
    if (seq !== onboardSeq) return;
    funded = bal !== null && bal >= GAS_FEE_UGNOT * 2n;
    el("onboard-fund-copy").textContent = funded
      ? `${gnot(Number(bal))} ready to use.`
      : `Paste ${short(account.address)} into the faucet; clicking the faucet link copies it.`;
  } else {
    el("onboard-fund-copy").textContent = "Get free test GNOT from the faucet.";
  }
  const setStep = (id, done, text) => {
    const row = el(id);
    row.classList.toggle("done", done);
    row.querySelector(".onboard-state").textContent =
      `${done ? "✓ " : ""}${text}`;
  };
  setStep(
    "onboard-install",
    hasAdena,
    hasAdena ? "Adena installed" : "1. Install Adena",
  );
  setStep(
    "onboard-connect",
    !!account,
    account ? `Connected to ${CHAIN_ID}` : "2. Connect to Onyx",
  );
  setStep(
    "onboard-fund",
    funded,
    funded ? "3. Test GNOT ready" : "3. Get free test GNOT",
  );
  el("onboard-connect-btn").hidden = !!account || !hasAdena;
  box.hidden = hasAdena && account && funded;
  if (hasAdena && account && funded)
    onboardStoreSet("vickrey.onboard.hidden", true);
}

// --- The bid panel ----------------------------------------------------------
//
// Everything a bidder needs, in one place. The seal is computed here with
// WebCrypto so nobody has to run sha256 by hand; the secret is kept in this
// browser, because a seal you cannot reveal forfeits the bond; and both calls
// are printed ready to paste. The chain still does the work — this only removes
// the typing between wanting to bid and bidding.

const BID_STORE = "vickrey.sealedbid.v1";

const el = (id) => document.getElementById(id);

// Deep-link into gnoweb's action form with the arguments prefilled. gnoweb
// names each GET parameter after the function's parameter, so the commitment
// (or the reveal amount and salt) arrives already in the field and the bidder
// only attaches the bond and signs. Verified against the live realm:
// …$help&func=CommitBid&id=N&commitment=<hex> renders value="<hex>".
function actionUrl(id, fn, params) {
  const qs = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== "")
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
    .join("&");
  return `${REALM_URL}:${id}$help&func=${fn}${qs ? "&" + qs : ""}`;
}

function bidLinks(a, commitment, amount, salt) {
  el("bid-seal-link").href = actionUrl(a.id, "CommitBid", {
    id: a.id,
    commitment,
  });
  el("bid-reveal-link").href = actionUrl(a.id, "RevealBid", {
    id: a.id,
    amount,
    salt,
  });
}

function genSalt() {
  const bytes = new Uint8Array(18);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(36).padStart(2, "0"))
    .join("")
    .slice(0, 24);
}

async function sha256hex(str) {
  const buf = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(str),
  );
  return Array.from(new Uint8Array(buf), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}

// "1.5" -> 1500000. Returns null for anything that is not a positive amount
// with at most six decimals, so the panel never silently rounds a bid.
function toUgnot(raw) {
  const s = String(raw).trim();
  if (!/^\d+(\.\d{0,6})?$/.test(s)) return null;
  const [whole, frac = ""] = s.split(".");
  const ug = Number(whole) * 1e6 + Number((frac + "000000").slice(0, 6));
  return Number.isSafeInteger(ug) && ug > 0 ? ug : null;
}

// Matches commitmentOf() in the realm: sha256("<ugnot>|<salt>"), lowercase hex.
function commitmentOf(amount, salt) {
  return sha256hex(amount + "|" + salt);
}

function gnokeyCall(func, args, sendUgnot) {
  const parts = [
    "gnokey maketx call",
    `-pkgpath "${REALM}"`,
    `-func "${func}"`,
    ...args.map((a) => `-args "${a}"`),
  ];
  if (sendUgnot) parts.push(`-send "${sendUgnot}ugnot"`);
  parts.push(
    "-gas-fee 1000000ugnot",
    "-gas-wanted 1000000000",
    '-chainid "onyx-1"',
    '-remote "https://rpc.onyx.testnets.gno.land"',
  );
  return parts.join(" \\\n  ");
}

function bidStoreKey(id) {
  return BID_STORE + "." + id;
}

function loadSecret(id) {
  try {
    const raw = localStorage.getItem(bidStoreKey(id));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveSecret(id, secret) {
  try {
    localStorage.setItem(bidStoreKey(id), JSON.stringify(secret));
  } catch {
    // Private mode: the copy buttons still work, the note below explains.
  }
}

let bidAuction = null;
let bidSeq = 0;
let bidValid = false;

function myBidInAuction(a) {
  if (!account?.address || !a) return null;
  return a.bids.find((b) => b.bidder === account.address) || null;
}

function updateActionButtons() {
  const seal = el("bid-seal-wallet");
  const reveal = el("bid-reveal-wallet");
  if (!seal || !reveal) return;
  const a = bidAuction;
  const mine = myBidInAuction(a);
  const saved = a ? loadSecret(a.id) : null;
  const localSealed =
    account?.address && saved?.sealed && saved.bidder === account.address;
  const hasSealed = !!mine || !!localSealed;
  const phase = a?.phase;
  seal.disabled = true;
  reveal.disabled = true;
  seal.textContent = account
    ? "Sign commit with Adena"
    : "Connect & sign commit";
  reveal.textContent = account
    ? "Sign reveal with Adena"
    : "Connect & sign reveal";
  if (!a || !bidValid) return;
  if (phase === "commit") {
    if (hasSealed) {
      seal.textContent = "Seal already on chain";
    } else {
      seal.disabled = false;
    }
  }
  if (phase === "reveal" && hasSealed) {
    if (mine?.amount !== null && mine?.amount !== undefined) {
      reveal.textContent = "Reveal already on chain";
    } else {
      reveal.disabled = false;
    }
  }
}

function bidInputs() {
  return {
    amount: toUgnot(el("bid-amount").value),
    salt: el("bid-salt").value.trim(),
    commitment: el("bid-commitment").textContent,
  };
}

function renderBid(state) {
  const auctions = state.auctions || [];
  const a = auctions.find((x) => x.phase === "commit" || x.phase === "reveal");
  bidAuction = a || null;
  const body = el("bid-body");
  const off = el("bid-off");
  const tag = el("bid-tag");

  if (!a) {
    body.hidden = true;
    off.hidden = false;
    tag.textContent = "no auction open";
    tag.className = "tag pencil";
    updateActionButtons();
    drawOnboard();
    return;
  }

  body.hidden = false;
  off.hidden = true;
  tag.textContent =
    a.phase === "commit"
      ? "sealing — commit window"
      : "cracked — reveal window";
  tag.className = "tag " + (a.phase === "commit" ? "wax" : "mint");

  el("bid-task").textContent = `Auction #${a.id} · ${a.description}`;
  el("bid-cap").textContent =
    `Ceiling ${gnot(a.escrow)} · bond ${gnot(a.depositMin)} attached by this app — returned when you reveal.`;
  el("bid-seal-link").href = actionUrl(a.id, "CommitBid", { id: a.id });
  el("bid-reveal-link").href = actionUrl(a.id, "RevealBid", { id: a.id });

  const prior = loadSecret(a.id);
  const mine = myBidInAuction(a);
  if (mine && prior && !prior.sealed)
    saveSecret(a.id, { ...prior, sealed: true, bidder: account.address });

  const saved = loadSecret(a.id);
  if (saved) {
    el("bid-amount").value = String(saved.amount / 1e6);
    el("bid-salt").value = saved.salt;
  } else {
    el("bid-amount").value = (a.escrow / 2e6).toFixed(3);
    el("bid-salt").value = genSalt();
  }
  const locked = !!saved?.sealed;
  el("bid-amount").readOnly = locked;
  el("bid-salt").readOnly = locked;
  el("bid-resalt").disabled = locked;
  updateBid();
  drawOnboard();
}

async function updateBid() {
  const a = bidAuction;
  if (!a) return;
  const seq = ++bidSeq;
  const { amount, salt } = bidInputs();
  const hint = el("bid-hint");
  const out = el("bid-commitment");
  const copy = [
    el("bid-copy-commit"),
    el("bid-copy-seal"),
    el("bid-copy-reveal"),
  ];

  let problem = "";
  if (amount === null)
    problem = "Enter a positive price in GNOT, up to six decimals.";
  else if (amount > a.escrow)
    problem = `That is above the sponsor's ${gnot(a.escrow)} ceiling.`;
  else if (salt.length < 16)
    problem = "The salt must be at least 16 characters.";

  if (problem) {
    bidValid = false;
    hint.textContent = problem;
    hint.classList.add("warn");
    out.textContent = "—";
    out.classList.remove("ready");
    copy.forEach((b) => (b.disabled = true));
    bidLinks(a); // bare forms: no half-filled arguments to sign
    updateActionButtons();
    return;
  }

  const commitment = await commitmentOf(amount, salt);
  if (seq !== bidSeq) return; // a newer keystroke is already computing

  out.textContent = commitment;
  out.classList.add("ready");
  hint.classList.remove("warn");
  hint.textContent = `Seals ${gnot(amount)}. Win and you are paid the second-lowest bid — never less than this.`;
  copy.forEach((b) => (b.disabled = false));
  bidLinks(a, commitment, amount, salt);

  bidValid = true;
  const prior = loadSecret(a.id);
  if (!prior?.sealed)
    saveSecret(a.id, {
      amount,
      salt,
      commitment,
      sealed: false,
      bidder: null,
      at: Date.now(),
    });
  const note = el("bid-saved");
  note.hidden = false;
  note.textContent = prior?.sealed
    ? "Your sealed price and salt are locked in this browser. Changing the form now will not overwrite them; reveal with the sealed values."
    : "Draft price and salt are saved in this browser and nowhere else. They become locked here when you sign the commit — a seal you cannot reveal forfeits the bond.";
  updateActionButtons();
}

async function signSeal() {
  try {
    if (!window.adena) {
      openAdenaInstall();
      return;
    }
    if (!bidAuction || !bidValid) return;
    const { amount, salt, commitment } = bidInputs();
    await signRealmCall(
      "CommitBid",
      [bidAuction.id, commitment],
      bidAuction.depositMin,
      "sealed bid",
    );
    saveSecret(bidAuction.id, {
      amount,
      salt,
      commitment,
      sealed: true,
      bidder: account.address,
      at: Date.now(),
    });
    el("bid-amount").readOnly = true;
    el("bid-salt").readOnly = true;
    el("bid-resalt").disabled = true;
    updateActionButtons();
    updateBid();
  } catch (err) {
    setTxStatus(err.message || String(err), "error");
  }
}

async function signReveal() {
  try {
    if (!window.adena) {
      openAdenaInstall();
      return;
    }
    if (!bidAuction || !bidValid) return;
    const { amount, salt } = bidInputs();
    await signRealmCall(
      "RevealBid",
      [bidAuction.id, amount, salt],
      0,
      "bid reveal",
    );
    updateActionButtons();
  } catch (err) {
    setTxStatus(err.message || String(err), "error");
  }
}

function positiveBlocks(raw) {
  const n = Number(String(raw).trim());
  return Number.isSafeInteger(n) && n >= 10 ? n : null;
}

function createInputs() {
  return {
    description: el("create-description").value.trim(),
    ceiling: toUgnot(el("create-ceiling").value),
    bond: toUgnot(el("create-bond").value),
    commitBlocks: positiveBlocks(el("create-commit-blocks").value),
    revealBlocks: positiveBlocks(el("create-reveal-blocks").value),
  };
}

function validateCreate() {
  const v = createInputs();
  if (v.description.length < 12)
    return { error: "Describe the task in at least 12 characters." };
  if (!v.ceiling) return { error: "Enter a positive payout ceiling in GNOT." };
  if (!v.bond) return { error: "Enter a positive minimum bond in GNOT." };
  if (v.bond >= v.ceiling)
    return {
      error: "The minimum bond should be smaller than the payout ceiling.",
    };
  if (!v.commitBlocks || !v.revealBlocks)
    return {
      error:
        "Commit and reveal windows must be integers of at least 10 blocks.",
    };
  return { value: v };
}

function createCommand() {
  const check = validateCreate();
  if (check.error) return check.error;
  const v = check.value;
  return gnokeyCall(
    "CreateAuction",
    [v.description, v.commitBlocks, v.revealBlocks, v.bond],
    v.ceiling,
  );
}

async function signSettle(id) {
  try {
    if (!window.adena) {
      openAdenaInstall();
      return;
    }
    await signRealmCall("Close", [id], 0, `settlement of auction #${id}`);
  } catch (err) {
    setTxStatus(err.message || String(err), "error");
  }
}

async function signCreateAuction() {
  const check = validateCreate();
  if (check.error) {
    setTxStatus(check.error, "error");
    return;
  }
  const v = check.value;
  try {
    if (!window.adena) {
      openAdenaInstall();
      return;
    }
    await signRealmCall(
      "CreateAuction",
      [v.description, v.commitBlocks, v.revealBlocks, v.bond],
      v.ceiling,
      "task auction",
    );
  } catch (err) {
    setTxStatus(err.message || String(err), "error");
  }
}

async function copyText(text, btn) {
  const label = btn.textContent;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
  btn.textContent = "Copied";
  setTimeout(() => (btn.textContent = label), 1500);
}

function sealCommand() {
  const a = bidAuction;
  return gnokeyCall(
    "CommitBid",
    [String(a.id), bidInputs().commitment],
    a.depositMin,
  );
}

function revealCommand() {
  const a = bidAuction;
  const { amount, salt } = bidInputs();
  return gnokeyCall("RevealBid", [String(a.id), String(amount), salt]);
}

function wireWallet() {
  el("connect-wallet").addEventListener("click", async () => {
    if (!window.adena) {
      window.open("https://adena.app", "_blank", "noopener");
      return;
    }
    try {
      await connectWallet();
      drawOnboard();
    } catch (err) {
      setTxStatus(err.message || String(err), "error");
    }
  });
  el("onboard-connect-btn").addEventListener("click", async () => {
    try {
      await connectWallet();
      drawOnboard();
    } catch (err) {
      setTxStatus(err.message || String(err), "error");
    }
  });
  el("onboard-hide").addEventListener("click", () => {
    onboardStoreSet("vickrey.onboard.hidden", true);
    el("onboard").hidden = true;
  });
  el("onboard-faucet").addEventListener("click", () => {
    if (account?.address)
      navigator.clipboard?.writeText(account.address).catch(() => {});
  });
  el("create-auction-wallet").addEventListener("click", signCreateAuction);
  el("create-copy-command").addEventListener("click", (e) => {
    const check = validateCreate();
    if (check.error) {
      setTxStatus(check.error, "error");
      return;
    }
    copyText(createCommand(), e.currentTarget);
  });
  el("create-form").addEventListener("submit", (ev) => ev.preventDefault());
}

function wireBid() {
  el("bid-form").addEventListener("submit", (e) => e.preventDefault());
  ["bid-amount", "bid-salt"].forEach((id) =>
    el(id).addEventListener("input", updateBid),
  );
  el("bid-resalt").addEventListener("click", () => {
    el("bid-salt").value = genSalt();
    updateBid();
  });
  el("bid-copy-commit").addEventListener("click", (e) =>
    copyText(el("bid-commitment").textContent, e.currentTarget),
  );
  el("bid-copy-seal").addEventListener("click", (e) =>
    copyText(sealCommand(), e.currentTarget),
  );
  el("bid-copy-reveal").addEventListener("click", (e) =>
    copyText(revealCommand(), e.currentTarget),
  );
  el("bid-seal-wallet").addEventListener("click", signSeal);
  el("bid-reveal-wallet").addEventListener("click", signReveal);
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
    Bonds returned; the sponsor got the rest of the ceiling back.
    <p class="receipt-next">
      That is the whole rule. <a href="#bid">Place a sealed bid on the open auction →</a>
    </p>`;
  cracking = false;
  btn.disabled = false;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// --- Boot -------------------------------------------------------------------

function renderState(state) {
  renderLive(state);
  renderBid(state);
  renderReceipts(state);
  renderStats(state);
  renderCeremony(pickCeremonyAuction(state.auctions));

  document.getElementById("height-label").textContent = state.live
    ? "· read live from the chain"
    : "· snapshot fallback";
}

async function refreshAuctionState({ fallback = true } = {}) {
  let state = null;
  try {
    state = await loadLive();
    document.getElementById("snapshot-note").textContent =
      "Read live from the Onyx testnet RPC.";
  } catch (err) {
    if (!fallback) {
      setTxStatus(
        `Transaction broadcast, but the refresh failed: ${err.message || err}`,
        "error",
      );
      throw err;
    }
    state = { auctions: SNAPSHOT.auctions, live: false };
    document.getElementById("snapshot-note").textContent =
      `Snapshot fallback (height ${SNAPSHOT.height}) — the RPC was unreachable from this browser. ` +
      `Live realm: ${REALM_URL}`;
    console.warn("falling back to snapshot:", err);
  }
  renderState(state);
  return state;
}

async function boot() {
  document.getElementById("crack").addEventListener("click", crackTheWax);
  document.getElementById("reset").addEventListener("click", () => {
    if (ceremony) renderCeremony(ceremony);
  });
  wireWallet();
  wireBid();
  el("live-body").addEventListener("click", (ev) => {
    const btn = ev.target.closest("[data-settle-id]");
    if (btn) signSettle(Number(btn.dataset.settleId));
  });
  updateWalletUI();
  drawOnboard();
  setTimeout(() => {
    updateWalletUI();
    drawOnboard();
  }, 1000);
  await refreshAuctionState();
}

boot();

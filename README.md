# Vickrey

## The Auction House — the Gno.land build (active)

**A sealed-bid, second-price auction for bounded real-world tasks — live on
Gno.land's Onyx testnet, with money escrowed and settled by rule.** A sponsor
posts a task and locks a payout ceiling. Observers seal what they would charge
by publishing only a hash. When the commit window closes, the bids open
together; the lowest bid wins and is paid the second-lowest price. There is no
operator withdrawal path and no admin key in settlement.

- **Use it:** <https://sneldao.github.io/vickrey/auction/> — connects Adena,
  switches to Onyx, computes the seal locally, signs commit/reveal directly,
  and lets any wallet open a new task auction.
- **Realm:** <https://onyx.testnets.gno.land/r/g1jntjtn86cve7uxwjaq0zx09ly3m5yzswgs62vq/auctionhouse3>
- **Source, tests, threat table:** [`realm/auctionhouse3/`](realm/auctionhouse3/)
- **Film:** <https://youtu.be/lEfNt6TCYYE>
- **Hackathon write-up:** [docs/GNO_TAVERN.md](docs/GNO_TAVERN.md)

### Try it in 60 seconds

1. Open the front end and connect Adena. The page offers to switch Adena to
   the Onyx testnet.
2. Use the faucet link for free test GNOT; the page copies your address when
   you open it.
3. Either place a sealed bid on the live task or open your own task auction.
   The app always attaches the auction's minimum bond, so the deposit does not
   narrow down your price.
4. Without a wallet, press _Crack the wax_ to replay a settled auction from
   chain state and compare the numbers with the realm itself.

### What is proven

`auctionhouse` settled three auctions by rule on Onyx (heights
1732647–1733148). The hardened front-door `auctionhouse3` holds two settled
receipts and an open auction. The newest, #3, was opened, sealed twice,
revealed and settled by three freshly generated addresses at heights
1805263–1805355, with `Close` called by an address holding no bid: a 1.2 GNOT
bid won and was paid the 2.5 GNOT second price. The deployed realm matches
`realm/auctionhouse3/auctionhouse3.gno`; the front end reads realm state
directly over the public RPC.

### Honest limits

Testnet GNOT has no value. No external address has bid yet. Payout privacy is
not claimed: reveals are public by construction. The bridge to Reality
Receipts is direction, not a shipped integration. Mainnet deployment is
required by the 2026-12-11 Gnome Tavern rule and is prepared but funds-gated —
see [`realm/README.md`](realm/README.md#deploy-to-mainnet-gnoland-1).

## Wider product context

**Receipts for real life.** Vickrey is being developed as an agentic
ground-truth layer: a claim is checked against remote evidence first, and
when that is not enough, a bounded field task would pay a human observer for a
sealed record.

The current codebase implements the field-record primitive underneath that
direction. Record a sighting, seal it on your device with an Ed25519
signature, and anchor its commitment in a Zcash encrypted memo. Share one
sealed record when you choose: a recipient can check its contents and
signature locally, then ask the anchor service to check the memo. The
shielded demo uses a private regtest chain; it is not a mainnet or
public-testnet deployment. On-phone, offline identification is planned; the
current model integration uses a reachable server.

## QIE Hackathon 3.0 — closed, did not place

> **Result (2026-12-10): no award.** The write-up of what the winning projects
> did and what it changes is [docs/POSTMORTEM_QIE.md](docs/POSTMORTEM_QIE.md).
> The live work in this repo is the Gno.land auction — see
> [docs/STATUS.md](docs/STATUS.md). The material below is the record of the
> filing.

**Reality Receipts was submitted in the AI + Autonomous Agents track.** The
fastest evaluation path is [docs/JUDGES.md](docs/JUDGES.md): it links the live
demo, product video, verified QIE mainnet escrow contract, real-funds proof
receipt, transaction evidence, independent verification command, and honest MVP
limitations.

- **Interactive testnet demo:** [open Reality Receipts](https://vickrey.144.202.117.160.sslip.io/receipts/)
- **Product video:** [reality-receipts-demo.mp4](https://vickrey.144.202.117.160.sslip.io/reality-receipts-demo.mp4)
- **Mainnet escrow contract:** [`0x7d073fA73c8D3D0be7E28c7aA7A2753329B0438A`](https://mainnet.qie.digital/address/0x7d073fA73c8D3D0be7E28c7aA7A2753329B0438A)
- **Real mainnet proof receipt:** [challenge `1f09b25e`](https://vickrey.144.202.117.160.sslip.io/receipts/?receipts=%2Fmainnet&challenge=1f09b25e-fcbb-4b88-aa61-d0c119129093)
- **Independent verification:** run `python3 scripts/verify_qie_proof.py`

Two completed mainnet proofs demonstrate evidence-conditioned settlement in
both directions: the accepted proof paid the observer **0.001 real QIE**
(2026-11-29), and the rejected proof refunded the sponsor's escrow in the same
resolution transaction (2026-11-30). Same workflow, opposite evidence outcomes,
money moving opposite directions — the evidence, not operator goodwill,
decides settlement. The public interactive workflow remains testnet-only;
real-funds mainnet mutation routes are intentionally operator-controlled and
not exposed through the public demo.

**How this differs from adjacent infrastructure:** data oracles transport data
that already exists; dispute layers adjudicate claims after evidence is
available; agent payment rails move money without knowing whether payment is
warranted; crowdsourced field platforms produce platform-internal answers
without cryptographic settlement receipts. Reality Receipts is the missing
combination — evidence-conditioned physical-world settlement with
privacy-preserving commitments and independently verifiable receipts. See the
category-by-category analysis in [docs/JUDGES.md](docs/JUDGES.md).

## Product direction

**The fact-checker that can leave the internet.** A user or agent posts a
claim; Vickrey produces an evidence brief, checks what remote data can
establish, and opens a bounded field task only when ground truth is still
needed. A verifier applies the rules, the settlement agent pays or refunds the
QIE escrow, and the result becomes a shareable receipt.

The QIE implementation lives in `services/receipts` and `apps/receipts`:
deterministic remote context, a bounded field task, a signed verdict, escrow
creation, evidence commitment, resolution transaction and a public receipt with
explorer links. It is an explicit MVP slice, not trustless verification. QIE
wallet/ID integration and broader evidence providers remain future work — see
[docs/REALITY_RECEIPTS.md](docs/REALITY_RECEIPTS.md),
[docs/QIE_SUBMISSION.md](docs/QIE_SUBMISSION.md) and
[docs/STATUS.md](docs/STATUS.md).

**The fourth facet — the price: Gno Tavern.** The seal commits to what you
saw; Reality Receipts settles whether to pay; neither yet discovers what the
task is _worth_. The Gno.land realm (Gnome Tavern hackathon on DoraHacks,
submissions close 2026-12-18) makes the project's name literal: a sealed-bid,
second-price **auction realm** — commit in secret, pay the second price, truth
is the winning strategy. It is **live on the Onyx testnet** with two
settled receipts and an open auction
([open the board](https://onyx.testnets.gno.land/r/g1jntjtn86cve7uxwjaq0zx09ly3m5yzswgs62vq/auctionhouse3);
[demo film](https://youtu.be/lEfNt6TCYYE)), tested and documented in
[`realm/`](realm/README.md) and [docs/GNO_TAVERN.md](docs/GNO_TAVERN.md),
and submitted to the Gnome Tavern hackathon
([BUIDL 53849](https://dorahacks.io/build/53849)). It is additive: nothing existing is
modified, and the price-discovery path back to Reality Receipts is stated as
direction, not claim.

> **Try the QIE testnet receipts demo:** [open Reality Receipts](https://vickrey.144.202.117.160.sslip.io/receipts/)
> and run one bounded public claim. Test QIE has no economic value; resolution
> is operator-controlled in the MVP.

> **Try the live shielded demo:** [open the field client](https://vickrey.144.202.117.160.sslip.io/field/?anchor=shielded&minDelay=0&jitter=0)
> (demo timing overrides active — production holds the 30-minute delay),
> load the sample walk, sync, watch the receipts confirm, then share one
> record and check its signature locally plus its memo via the anchor
> service in the explorer.
> A **sample** anchored receipt is live for inspection:
> [explorer deep link](https://vickrey.144.202.117.160.sslip.io/explorer/?receipt=rec_f57fb47d49f8420ca5a4e8232cdbed3a)
> — verified with the service's own wallet on a private regtest chain; not a
> trustless proof, not real ZEC.
> [Deployment instructions](docs/DEPLOY_DEMO.md) describe the stack.
> The GitHub Pages frontend below can use the same live service; public-ledger mode remains an explicit option.

The name borrows the metaphor: **Vickrey** is named for William Vickrey's
**sealed-bid auction** — committing to a value in secret. Here the commit is
cryptographic, not economic: your phone **seals** what you saw and tampering
**cracks the seal**. Nothing in the mechanism makes an observation true —
it makes changes detectable ([docs/BRAND.md](docs/BRAND.md)).

**What is real vs. what is planned lives in exactly one place:
[docs/STATUS.md](docs/STATUS.md).** Every claim below links there rather than
arguing for itself.

## The loop

```
see it ──► record an observation; optionally ask a reachable model for an ID
     ──► sign {observed_at, location, model_id, payload} on the device
     ──► append to a local hash-chained log
     ──► (back in range) anchor the commitment in an encrypted Zcash memo
     ──► share one signed record; verify locally and check its memo via the service
```

Three layers, one job each:

1. **Identify** — the field client talks to any OpenAI-compatible endpoint;
   a real Gemma 3 4B run is verified server-hosted over a reachable server.
   On-device, offline execution is planned, not shipped — there is no claim
   the page identifies anything without a network.
2. **Prove** — each record is signed by a device key and hash-chained to its
   predecessor. A signature verifies the signed bytes under that key; it does
   not prove the observer's identity or capture time. A verified memo binds
   the commitment to a transaction at a block height. On a trusted chain this
   establishes that the committed record existed no later than that block.
   Our regtest demo is a chain operated by this project.
3. **Share** — export an encrypted backup, or disclose one sealed record as
   a signed bundle a recipient can check locally before asking the anchor
   service to confirm the memo. That check runs on the service's wallet —
   a trusted service, not independent verification. Raw data stays
   off-ledger.

## The anchoring rule (what makes this responsible)

**Anchor commitments, not observations.** In the default shielded mode,
only a commitment goes to the anchor service, which places it in an encrypted
memo. The public chain does not reveal the observation, device signature or
device public key. It does reveal a transaction, its block placement and fee.

The explicitly selected legacy public mode also publishes the device key,
signature, timestamp, coarse area and species summary. Exact coordinates and
photos are not published by either anchor flow. A disclosure file intentionally
reveals the selected record, including its recorded coordinates.

- **Locations stay off the public anchor.** The observer decides whether to
  share a record containing them with a recipient.
- **Science can still retract.** Wrong IDs get corrected off-chain while the
  anchor still proves the record's early state.
- **Researchers can actually use it.** The ledger is the trust wrapper; the
  source now includes privacy-preserving Darwin Core export, but the hosted
  Pages client has not yet been updated to publish it.

**Integrity is not accuracy**: verification detects changes against a sealed
commitment. It does not establish that the observation or identification was
true, or that a device's clock was correct.

## ECATHON history and subsequent improvements

Week 1 (Hacktoberfest) proved the seal; **ECATHON** closes the privacy gap
it left open. The current anchor ledger publishes `who + what + coarse where +
when` — an immutable correlation map. A stranger who checks block height can
still build "who observed the rare bird, where, and when".

The current implementation puts the commitment in the **encrypted memo**.
Unlike the original beacon-only mode, this binds the commitment to the
transaction's contents. The service reads the memo with its wallet; a browser
recipient still trusts that service for the memo check. Shielded field rewards
remain a design, with no payouts.

The first commit was **2026-10-06**, within the documented Sep 28 – Oct 28
build window. The verification, disclosure, recovery and deployment work
dated **2026-10-30 is post-submission work**. It must not be represented as
part of the code available before the Oct 28 deadline.
Historical plan: [ECATHON](docs/archive/ECATHON.md).

## Run it locally

```bash
bash scripts/demo_field.sh
# prints a field-client URL wired to a mock Hornet via the anchor relay;
# seal a sample, verify the chain, edit it, watch the crack refuse to sync
```

The **sample walk** (around Dalston: ivy confirmed, a robin _corrected_ from
the model's wrong "common blackbird", hawthorn confirmed) seals through the
ordinary logbook — real hashes, real Ed25519 signatures — so the demo needs no
camera, no model, and no network. The correction is sealed beside the model's
original suggestion, which is the whole thesis in one row.

Want the real model in the loop: run `gemma3:4b` in Ollama and append
`&endpoint=…&model=gemma3:4b` to the printed URL — [docs/OPS.md](docs/OPS.md)
covers it, including what that does _not_ prove.

## GitHub Pages frontend and legacy public demo

Pushes to `main` publish these static files via GitHub Pages. The Pages build
patches the generated `config.js` so the published clients point at the live
`https://vickrey.144.202.117.160.sslip.io/api` anchor service (a private
regtest chain, no real ZEC); nothing silently falls back to public — if the
service is down the client says so. To see the legacy public-ledger flow
explicitly, pass `anchor=public`:

- **Field client (public anchor):** <https://sneldao.github.io/vickrey/field/?anchor=public>
- **Field client (shielded):** <https://sneldao.github.io/vickrey/field/>
- **Explorer:** <https://sneldao.github.io/vickrey/explorer/> — the evidence board,
  with a plain-language glossary and the same definition on every status stamp
- **Showcase:** <https://sneldao.github.io/vickrey/> — its "What is actually
  running" panel fetches `/health` at page load, so the page can't claim what
  has stopped being true.
- **Ledger:** <https://vickrey-ledger.fly.dev> (`/health`, `/docs`)
- **92-second film:** [YouTube](https://youtu.be/9BmpLblSHUM) (unlisted; shows
  server-hosted Gemma and a mock Hornet)

## Stack

- **Identify:** open-weight model (Gemma 3 4B verified server-hosted; on-device planned)
- **Prove:** WebCrypto Ed25519 seal + hash-chained journal (`apps/field`)
- **Commons / anchor verifier:** `services/ledger` — FastAPI + SQLite, optional Atlas + Tavily
- **Explorer:** `apps/explorer` — static; published at `/explorer/`, also served
  on port 8090 for the local demo box
- **Hosting:** Fly.io (ledger), GitHub Pages (client + showcase)
- **Shielded demo:** combined static site and zanchor behind HTTPS; a private
  regtest node, with persistent receipts. See [deployment](docs/DEPLOY_DEMO.md).
- **Anchor (optional):** private Hornet via
  [eclipse-aerios/iota-tangle](https://github.com/eclipse-aerios/iota-tangle)
- **License:** [Apache-2.0](LICENSE)

## Docs

- [docs/README.md](docs/README.md) — the map of the doc tree.
- [docs/STATUS.md](docs/STATUS.md) — **the** honest table. Start here.
- [docs/OPS.md](docs/OPS.md) — runbook: local demos, Fly deploy, Atlas/Tavily
  gotchas, seeding, the ledger API, tests.
- [docs/STRATEGY.md](docs/STRATEGY.md) — positioning, architecture, anchoring
  design, competitors, risks, interop.
- [docs/REALITY_RECEIPTS.md](docs/REALITY_RECEIPTS.md) — the agentic
  ground-truth direction, local demo slice and proposed QIE integration.
- [docs/GNO_TAVERN.md](docs/GNO_TAVERN.md) — the Gnome Tavern auction: a
  sealed-bid second-price realm, live on the Onyx testnet and submitted as
  [BUIDL 53849](https://dorahacks.io/build/53849).
- [docs/PRIVACY.md](docs/PRIVACY.md) — the threat model: the timing mitigation with its numbers, the residual leaks named, and the questions still open.
- [docs/DISCLOSURE_DESIGN.md](docs/DISCLOSURE_DESIGN.md) — implemented sharing flow and its trust limits.
- [docs/DEPLOY_DEMO.md](docs/DEPLOY_DEMO.md) — combined site, private regtest service, and recovery runbook.
- [docs/ON_DEVICE_SPIKE.md](docs/ON_DEVICE_SPIKE.md) — feasibility write-up for running field identification on-device; unmeasured.
- [docs/SHIELDED_REWARDS_DESIGN.md](docs/SHIELDED_REWARDS_DESIGN.md) — design write-up for shielded TAZ rewards; no payouts.
- `scripts/demo_zcash.sh` — one command: mock shielded anchor, contract walk, explorer link. `--zanchor URL` runs the same checks against the real service.
- [docs/film/ecathon/](docs/film/ecathon/) — the 92 s ECATHON submission film source (HyperFrames): it seals its own narration hash through zanchor (`SEAL.json`); renders and media are not committed.
- `scripts/seed_ledger.mjs` — refill a ledger's board from the sample walk, under a visible `sample-walk` flow (every deploy resets it; see OPS.md).
- [docs/BRAND.md](docs/BRAND.md) — the seal narrative, colour and type system.
- [docs/archive/](docs/archive/) — closed work, kept as filed: Hacktoberfest
  Week 1, ECATHON, the QIE-era status table, and the decommissioned anchor
  service.

## References

- <https://github.com/eclipse-aerios/iota-tangle>
- <https://github.com/eclipse-aerios/iota-messages-api>
- <https://github.com/iotaledger/hornet>
- <https://dwc.tdwg.org/>

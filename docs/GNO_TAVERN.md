# Gnome Tavern (Gno.land) — the auction the project is named after

_Status: deployed and proven, 2026-12-09. The realm is live on the Onyx
testnet at `gno.land/r/g1jntjtn86cve7uxwjaq0zx09ly3m5yzswgs62vq/auctionhouse`
— three auctions settled by rule with real testnet transactions, gnoweb
rendering verified, and a 59 s demo film cut from the live pages. What
remains is the DoraHacks submission itself (closes **2026-12-18 01:00
UTC**). [STATUS.md](STATUS.md) is the single honest table.
Submission window closes **2026-12-18 01:00 UTC**. [STATUS.md](STATUS.md) is
the single honest table._

## Build log (2026-12-09)

| Step             | State                                  | Evidence                                                                                                                                                                                                                                                                                                                                             |
| ---------------- | -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Toolchain        | Installed, pinned                      | Gno v1.8.1 (`gno`, `gnokey`, `gnodev`, `gnoweb`) into `~/.gno/bin`; `GNOROOT` pointed at a v1.8.1 source checkout for stdlib resolution                                                                                                                                                                                                              |
| Realm written    | Done                                   | `realm/auctionhouse/auctionhouse.gno`: commit–reveal, GNOT escrow, second-price settlement, bonds, forfeits, tie-break, `Render` board + detail                                                                                                                                                                                                      |
| Unit tests       | 13/13 green, lint clean                | `gno test ./...` in `realm/auctionhouse`; covers phases, seal mismatch (seal survives a wrong attempt), sponsor-bid ban, bond minimum, tie-break, escrow cap, forfeits to sponsor, render states                                                                                                                                                     |
| Local chain loop | Proven end to end                      | `gnodev local` + `realm/demo_local.sh`: create (10 GNOT escrow), 3 sealed bids (3/4/2 GNOT), 3 reveals, close. Settlement event: winner `g1g6g47r…`, `paid_ugnot=3000000` (the second price), `refunded_ugnot=7000000`, all bonds returned — exactly the rule                                                                                        |
| gnoweb render    | Verified locally and on testnet        | Board lists auctions with `sealed`/`cracked`/`settled` stamps; detail shows seal fingerprints, revealed prices and the settlement line                                                                                                                                                                                                               |
| Testnet deploy   | **Live** (front door: `auctionhouse3`) | `addpkg` at height 1732647 (TX `ibHMQZd2…`, `…/auctionhouse`), 16:xx (`…/auctionhouse2`), and the hardened `…/auctionhouse3`; GPA enablement is automatic and took minutes for each. Renders on <https://onyx.testnets.gno.land/r/g1jntjtn86cve7uxwjaq0zx09ly3m5yzswgs62vq/auctionhouse3> (gno.land itself is the mainnet viewer and correctly 404s) |
| Testnet settle   | 3 auctions, real txs                   | #2: three seals (3/4/2 GNOT), three reveals, winner paid the **3 GNOT second price**, 7 GNOT refunded, bonds returned, forfeits 0. #1: a silent seal forfeited 1 GNOT to the sponsor, winner paid the 4 GNOT second price. #3: nobody revealed — 3 GNOT forfeited, escrow returned intact. Heights 1732647–1733148                                   |
| Demo video       | **Done** — 59 s                        | Cut from the live pages; `docs/film/gnome-tavern/gnome-tavern-demo.mp4` (not committed by repo rule, `*.mp4`); per-shot provenance in [`film/gnome-tavern/README.md`](film/gnome-tavern/README.md)                                                                                                                                                   |

Two Gno quirks worth keeping in `realm/README.md`: the stdlib `sort`
package has no `sort.Slice` (insertion sort used instead, bid sets are tiny),
and `gnodev` advances roughly two blocks per transaction, so local windows
are sized 6/6 and failed transactions consume blocks too.

### What is left

1. **Submission: done** (2026-12-09). The BUIDL
   ([build/53849](https://dorahacks.io/build/53849)) is registered — the
   hackathon Builds list shows it with status "submitted", and the hackathon
   page's button reads _Manage Submission_. The Build page (logo, description,
   tags, links) stays editable until judging.
2. **One known gap.** The organizer-only answer fields keep the **first**
   realm path (`…/auctionhouse` — live and correct). DoraHacks offers no
   edit for organizer answers after submission, so the hardened front door is
   carried on the public Build as the Website link and in the description. If
   the organizers need the exact final URL in their records, use the
   hackathon's _Message_ button once.
3. **Keep the realm alive** through judging: the front door already shows a
   real micro-task auction open for bids and a settled second-price receipt.
   The monthly loop after judging is in
   [`GNO_RETENTION.md`](GNO_RETENTION.md).

## The opportunity

[Gnome Tavern](https://dorahacks.io/hackathon/gnome-tavern/detail) is a
Gno.land hackathon on DoraHacks: **$40,000 paid in GNOT** — $10,000 upfront
across 16 projects (1st $2,000, 2nd $1,000, 14 × $500 Builder Awards), plus a
$30,000 Builder Retention pool that pays winners up to 4× their prize for
keeping the project live and growing at months 3 and 6.

No required themes. Build a dApp, realm, tool, or demo — **as long as it is
deployed and working on the Gno.land testnet and the code is public.** The
required submission package:

1. A live testnet deployment link
2. A public code repository
3. A genuine Gno component (a realm or package)
4. A README explaining what it does and how to use it
5. A demo video showing it working
6. A short description

Judging: **technical quality 40%**, user appeal 20%, creativity 20%,
docs + demo 20%. Project names may not use the "Gno" prefix or imply official
Gno.land connection — _Vickrey_ is compliant. Not eligible: mockups,
undeployed code, entries without a real Gno component.

**The retention prize fits this project unusually well.** Its criteria —
still live, monthly releases, unique users, transactions calling the realm,
adoption by another project — reward exactly what a product layer (not a
throwaway demo) looks like. The auction realm below is designed to become the
pricing layer of Reality Receipts, so "keep shipping on Gno" and "keep
shipping Vickrey" would be the same action.

## Why Vickrey belongs here: the fourth facet

The name was always a borrowed mechanism. William Vickrey's sealed-bid
second-price auction is mechanism design that **makes truth the winning
strategy** — bid your real value, because you cannot see the others and you
pay the second price anyway. [BRAND.md](BRAND.md) says it plainly: the seal
commits without disclosing and cannot be changed after close. So far that
metaphor has driven everything _except_ an actual auction:

| Facet          | Hackathon                       | What it added                           | State                                        |
| -------------- | ------------------------------- | --------------------------------------- | -------------------------------------------- |
| The seal       | Hacktoberfest Week 1 (Oct 2026) | Tamper-evident Ed25519 logbook          | Built                                        |
| The privacy    | ECATHON (Oct 2026)              | Shielded commitment anchoring           | Built (regtest demo decommissioned)          |
| The settlement | QIE (Nov 2026)                  | Evidence-conditioned escrow, receipts   | Built, testnet + operator-run mainnet proofs |
| **The price**  | **Gnome Tavern (Dec 2026)**     | **A real sealed-bid auction, on-chain** | **Not built — this plan**                    |

One primitive underneath all four: **commit in secret; settle by a rule,
not by discretion.** The observation seal commits to what you saw. The
auction realm commits to what a task is worth. The Gno build makes the
project's name literal, on a chain whose smart-contract language (Gno) is
interpreted Go — the same syntax the field/anchor services already speak.

**This is additive, not a replacement.** Nothing existing changes: the QIE
receipts deployment, the GitHub Pages frontend, the sealed field client and
the archive stay untouched. The new work is a `realm/` directory in this repo
(a realm is genuinely new code, not a port of any existing service), a Gno
testnet deployment, a README section and a demo video.

## The design: a sealed-bid auction realm

A single realm — `r/<deployer>/auctionhouse` (final account path decided at
deploy time; the _project_ name stays Vickrey) — implementing the procurement
variant of a Vickrey auction. This is the shape Reality Receipts eventually
needs: a sponsor wants a bounded field task done; observers sealed-bid what
it would cost them; the **lowest** honest bid wins and is paid the
**second-lowest** bid, so telling the truth about your cost is the dominant
strategy.

### Realm surface (draft)

```go
// gno.land/r/.../auctionhouse
CreateAuction(description string, commitPhase, revealPhase int64, minDeposit coin.Coin) // sponsor opens, escrows payout ceiling
CommitBid(auctionID int, commitment string)   // bidder escrows deposit, publishes hash(bid‖salt) — a seal
RevealBid(auctionID int, bid coin.Coin, salt string) // after commit phase closes; mismatched reveal forfeits deposit
Close(auctionID int)                          // after reveal phase: lowest bid wins, pays second-lowest;
                                             // losers refunded; winner's deposit credited; seller settles
Render(path string) string                    // gnoweb: the auction house page — board, phases, status stamps
```

Mechanism rules, all deterministic on-chain state (no oracles, no LLM, no
off-chain dependencies — which is where the 40% technical-quality weight
lives):

- **Two-phase commit–reveal.** Bids are sealed during the commit phase by
  publishing only `hash(bid‖salt)` — the same commit-in-secret primitive as
  the observation seal. The reveal phase opens them together; nobody can
  tailor a bid to what they saw.
- **Second-price settlement.** Winner pays the second-lowest bid; the
  property that makes truthful bidding dominant. Settlement logic is a few
  dozen lines of testable Go-syntax code.
- **Escrow and refunds** in GNOT inside the realm: deposits bind bids
  (a non-revealed or lying commitment forfeits), losers are refunded in the
  close transaction, one settlement transaction per auction — the
  "money moves by rule, not goodwill" property already proven on QIE.
- **Fixed reveal window doubles as anti-sniping**: no bid can be changed
  after commit close; the wax cracks at a known block.

### The demo surface (where vickrey-game already did the work)

The hackathon explicitly rewards "a game, a board or forum, or a page that
renders directly in gnoweb." The realm's `Render` becomes the auction house:
a board of live auctions, plain-language status stamps (the explorer's
glossary discipline), a reveal ceremony and a settlement screen. The design
language is already built and proven in
[vickrey-game](https://github.com/udirobert/vickrey-game) (the Remix jam
game: sealed bids, wax seals, tamper tells, the "80 DUCATS" reveal ceremony,
settlement screen) — that repo is the design source and trailer vocabulary,
reused here for the on-chain expression. Its existing trailer material can
seed the demo video; the existing game stays untouched.

Optional stretch (only if the MVP lands early): a GRC-20 "ducats" token so
the auction plays in game currency. The MVP stays GNOT-native — one honest
mechanism beats two half-built ones.

## The bridge back to the product

This is the "multifaceted yet cohesive" move: the realm is not a side quest,
it is the missing economic layer of
[REALITY_RECEIPTS.md](REALITY_RECEIPTS.md):

- **Today:** a bounded field task pays an operator-set fixed bounty. The
  price is a guess by us.
- **After the auction realm exists:** the same task can be priced by sealed
  bids from real observers — second-price pays their honest cost, on-chain,
  without a coordinator. The Gno realm is the reference implementation of
  that mechanism, and the QIE escrow path already demonstrates the
  settlement half.
- **Agent entry:** the hackathon names "AI agents built with gnomcp" as a
  tool track. Reality Receipts is agent-initiated by design — an agent
  procuring a field observer through a sealed-bid realm is the same
  story on new rails, and a credible gnomcp demo surface for later.

Nothing wires the two chains together in this submission. The bridge is a
design claim in the README, stated as such — the same
real-vs-planned discipline as everywhere else in this repo.

## Submission checklist (mapped to requirements)

| Requirement                 | Plan                                                                                     |
| --------------------------- | ---------------------------------------------------------------------------------------- |
| Live Gno testnet deployment | `gnokey` deploy of the realm — **blocked on faucet funding**; steps in `realm/README.md` |
| Public repository           | this repo (`sneldao/vickrey`, already public), new `realm/` — existing code untouched    |
| Genuine Gno component       | `realm/auctionhouse`: the realm + 13 tests, pure Gno                                     |
| README                      | `realm/README.md` written; this doc; STATUS.md row                                       |
| Demo video                  | reveal-ceremony walkthrough of a testnet auction (pending deployment)                    |
| Short description           | one paragraph, tested against STATUS.md claims                                           |

## Build plan (9 days, ~evening-sized)

| Phase                  | Days      | Exit state                                                                                           |
| ---------------------- | --------- | ---------------------------------------------------------------------------------------------------- |
| 0. Decide + toolchain  | Dec 9–10  | Go + Gno toolchain (`gnofaucet`/`gnodev`, `gnokey`) installed; testnet account funded                |
| 1. Realm core          | Dec 10–13 | Commit–reveal, escrow, second-price close; unit tests green in `gnodev`; toolchain pitfalls logged   |
| 2. gnoweb render       | Dec 13–15 | Auction board + ceremony render; dogfood the full loop on a local dev chain                          |
| 3. Testnet + README    | Dec 15–17 | Deployed on Gno testnet; README section + this doc finalized; STATUS.md rows updated                 |
| 4. Demo video + submit | Dec 17–18 | 60–90 s walkthrough of a real testnet auction; DoraHacks BUIDL submitted before 2026-12-18 01:00 UTC |

Buffer note: phases 3–4 are cheap if 1–2 hold. If realm core is not test-green
by Dec 14, cut scope to a single-auction demo (no board, no GRC-20) — a
working second-price auction with a clean render beats a half-finished house.

## What this is not (honest limits)

- No code exists yet. No Gno toolchain, no account, no deployment.
- The realm does not integrate with QIE settlement in this submission; the
  price-discovery bridge is a stated direction, not a claim.
- Testnet GNOT has no economic value; nothing here is a market.
- The retention prize requires **mainnet** liveness at months 3 and 6 — that
  is a post-submission decision about real funds, made explicitly, not an
  implicit commitment.
- vickrey-game (separate repo, separate jam) is a design source only; it is
  not modified, and its live build is untouched.

## Decision

Green light recommended: the mechanism is small, deterministic and
well-understood; the design language and demo material already exist; the
deadline is tight but the MVP is one realm plus one render; and the work
compounds into the product's missing pricing layer rather than forking away
from it. If the decision lands by Dec 10, the plan above fits.

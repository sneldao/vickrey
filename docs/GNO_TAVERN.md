# Gnome Tavern (Gno.land) — the auction the project is named after

A sealed-bid, second-price procurement auction, written in pure Gno and live on
the Onyx testnet. Five auctions have settled by rule with real transactions
across the original realm and the hardened front door. Submitted to the
hackathon as [BUIDL 53849](https://dorahacks.io/build/53849); the improved
version now has to be filed as a **new** build to be reconsidered.

|           |                                                                                                                                                             |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Realm     | <https://onyx.testnets.gno.land/r/g1jntjtn86cve7uxwjaq0zx09ly3m5yzswgs62vq/auctionhouse3>                                                                   |
| Front end | <https://sneldao.github.io/vickrey/auction/>                                                                                                                |
| Source    | [`realm/auctionhouse3/`](../realm/auctionhouse3/), runbook in [`realm/README.md`](../realm/README.md)                                                       |
| Films     | 59 s walkthrough <https://youtu.be/LL6YIwrm9B0> · 26 s narrated <https://youtu.be/lEfNt6TCYYE> · 15 s vertical <https://www.youtube.com/shorts/IZnXSQ0vfbw> |

> **2026-12-11 rule update — mainnet is now required.** Builds must be deployed
> on Gno.land mainnet (`gnoland-1`) to be eligible for judging and prizes. The
> deployer received neither organizer batch, so any deployment before the
> 2026-12-18 01:00 UTC deadline is owner-self-funded. The realm is live and
> hardened on Onyx, and the migration is a deploy plus a front-end RPC switch,
> not a rewrite — commands and cost in
> [`realm/README.md`](../realm/README.md#deploy-to-mainnet-gnoland-1).

## The mechanism

A sponsor opens a task and escrows a payout ceiling. Bidders seal what the task
would cost them by publishing only `hash(bid‖salt)`; nothing is visible until
the reveal phase closes. Then the **lowest** bid wins and is paid the
**second-lowest**.

That last sentence is the whole point. Under second-price rules, bidding your
true cost is the dominant strategy: overstate and you lose work you wanted,
understate and you win at a price below your cost. The mechanism makes honesty
the profitable play instead of asking for it. It is the same primitive as the
observation seal — commit in secret, settle by a rule, not by discretion —
turned into a price.

Everything is deterministic on-chain state. No oracle, no LLM, no off-chain
service. GNOT escrow binds each bid: a bidder who never reveals, or reveals a
different price than they sealed, forfeits their bond to the sponsor.

## Evidence

| Claim                                      | Evidence                                                                                                                                                                                                                                                                                                                                                                          |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Realm is live and renders in gnoweb        | Deployed at heights 1732647+ (first realm), then `auctionhouse2`, then the hardened `auctionhouse3` now used as the front door                                                                                                                                                                                                                                                    |
| Five auctions settled by rule              | `auctionhouse` heights 1732647–1733148: #2 seals 3/4/2 GNOT, winner paid the 3 GNOT second price, 7 GNOT refunded; #1 a silent seal forfeited 1 GNOT; #3 nobody revealed, 3 GNOT forfeited, escrow returned intact. Front door `auctionhouse3`: #2 paid the 2.5 GNOT second price, #3 (heights 1805263–1805355) settled 1.2/2.5 GNOT — winner paid 2.5, 0.5 refunded, no forfeits |
| Anyone can play, start to finish           | Auction #3 on `auctionhouse3` was opened, sealed twice, revealed and settled by three addresses generated for it, and `Close` was called by an address with no bid. Their GNOT came from our own testnet account, so this proves access, not independence                                                                                                                         |
| Storage and gas are measured, not guessed  | `vm/qstorage` on the deployed realm: 39,510 bytes → 3.95 GNOT locked. Broadcast receipts: `CreateAuction` +3,902 bytes (390,200 ugnot), `CommitBid` +1,315–1,361 bytes (~135,000 ugnot), `Close` +65 bytes. Mainnet deploy ≈ 3.0 GNOT                                                                                                                                             |
| Mechanism is correct under test            | 13/13 tests, lint clean: phases, seal mismatch (a wrong attempt does not consume the seal), sponsor-bid ban, bond minimum, tie-break, escrow cap, forfeits, render states                                                                                                                                                                                                         |
| Hardened against known Gno attack patterns | [`SECURITY.md`](../realm/auctionhouse3/SECURITY.md): deterministic render, no pointer leaks, markdown escaping, `cur.IsCurrent` guard on settlement, 64-bidder cap                                                                                                                                                                                                                |
| A judge can see it without a wallet        | The front end reads the Onyx RPC directly, replays the ceremony, and falls back to a labelled snapshot if the RPC is unreachable                                                                                                                                                                                                                                                  |

Two Gno quirks are recorded in [`realm/README.md`](../realm/README.md): the
stdlib `sort` package has no `sort.Slice`, and `gnodev` advances roughly two
blocks per transaction, so failed transactions consume blocks too.

## The three surfaces

**The realm** is the mechanism and the proof. It is what the 40% technical
weight is judged on: small, deterministic, tested, and honest about its limits.

**The front end** exists because gnoweb renders markdown, and a mechanism you
cannot feel is a mechanism a judge will skim. It reads chain state live — the
open auction, its ceiling, bond and heights; the settled receipt; and a strip of
activity counted from the realm itself (auctions settled, bids sealed, GNOT paid
by rule, distinct addresses) — and animates the reveal ceremony the realm only
describes in text. The hero leads with the benefit, not the rule: _the lowest
bid wins, and is paid more than it asked._

It also carries the bidder and sponsor flows. `CommitBid` wants
`sha256("<ugnot>|<salt>")`, which is why the funnel used to end in a terminal
and produced no external bids. The **Place a sealed bid** panel computes the
commitment in the browser with WebCrypto, generates and preserves the salt,
connects Adena, switches it to Onyx, and signs commit/reveal directly. The app
always attaches the auction minimum bond, so deposit size does not narrow down
the bid. A sponsor can open a new task auction from the same page; settlement
can also be signed in the browser when a reveal window closes. gnoweb and
`gnokey` remain documented fallbacks, but they are no longer the primary path.
The chain still does the work; what is gone is the homework between wanting to
use the auction and using it.

**The films** are the same three states again, for people who will not click.
Per-shot provenance, including what is a reconstruction and what is a live
capture, is in [`film/gnome-tavern/README.md`](film/gnome-tavern/README.md).

## The bridge back to the product

This is a design claim, stated as one: the auction is the pricing layer Reality
Receipts is missing. Today a bounded field task pays an operator-set bounty —
our guess at what the work costs. With this mechanism, the same task is priced
by sealed bids from real observers, and the second price pays their honest
cost, on-chain, with no coordinator.

Nothing wires the two chains together in this submission. The QIE escrow path
already demonstrates the settlement half; this realm demonstrates the
price-discovery half. Joining them is future work, not a claim.

## Honest limits

- Testnet GNOT has no economic value. This is not a market yet.
- The retention prize requires **mainnet** liveness at months 3 and 6. That is
  a post-submission decision about real funds, made explicitly, not an
  implicit commitment. It is H10 in the internal premortem, which is kept with
  the working notes rather than published.
- No external bidder has used the open front-door auction. That is H9, and it
  is the one number a judge can check that we cannot fake. A public
  announcement thread went out on 2026-12-10; until someone with a GNOT key
  responds, that row stays at zero.
- The organizer-only answer field on DoraHacks records the first realm path
  (`…/auctionhouse`), which is live and correct. The hardened front door is
  carried on the public Build as the Website link and in the description;
  DoraHacks does not allow editing organizer answers after submission.

## What remains

| #   | Item                                    | Gate                                                                                                                                                                   |
| --- | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| H9  | A real external bid on the open auction | Needs people with Onyx wallets — drafts in [GNO_RETENTION.md](GNO_RETENTION.md)                                                                                        |
| H10 | Mainnet deploy                          | Closed for this deadline: owner chose not to self-fund after both organizer batches missed the deployer                                                                |
| H11 | Publish and resubmit                    | Improved source is pushed and Pages is live; remaining handoff is uploading the v4 film and optionally filing a new build, which is not prize-eligible without mainnet |

The month-1..6 loop that keeps the realm eligible for the retention pool is in
[GNO_RETENTION.md](GNO_RETENTION.md).

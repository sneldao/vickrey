# Gnome Tavern — copy for the resubmission

> **Status: filed 2026-12-12 to the existing BUIDL (dorahacks.io/build/53849) via
> ego-browser: Details rewritten, description updated, Save confirmed
> ("Updated 1 min ago"). The separate new-build resubmission was not needed —
> the rule says the newest submission is judged; the improved copy is live on
> the existing build. Remaining: replace the Mainnet lines with the real
> deployment link once GNOT lands.** The organiser's rule is that a build
> that missed the first screening "may submit an improved version as a new
> build", and the newest submission replaces the earlier one
> ([hackathon page](https://dorahacks.io/hackathon/gnome-tavern/detail)).
> Filing is a DoraHacks action under the account holder's login, so it is left
> to the human. Everything below is paste-ready.
>
> Deadline that matters: **2026-12-16 01:00 UTC** for the second (final) GNOT
> batch. Batch is sent 2026-12-16 13:00 UTC. Submissions close 2026-12-18
> 01:00 UTC.

## Fields

**Title** (unchanged, no "Gno" prefix)

```
Vickrey — The Auction House
```

**One line**

```
A sealed-bid, second-price auction in pure Gno: bidders seal a price, the lowest wins and is paid the second-lowest. Live on testnet and settled by rule with real transactions.
```

**Links**

| Field   | Value                                                                                     |
| ------- | ----------------------------------------------------------------------------------------- |
| Video   | <https://youtu.be/lEfNt6TCYYE>                                                            |
| GitHub  | <https://github.com/sneldao/vickrey>                                                      |
| Website | <https://sneldao.github.io/vickrey/auction/>                                              |
| Realm   | <https://onyx.testnets.gno.land/r/g1jntjtn86cve7uxwjaq0zx09ly3m5yzswgs62vq/auctionhouse3> |

**Tags** — Crypto / Web3 · DeFi · DAO / Community · DeSci

## Details

```markdown
The lowest bid wins — and is paid more than it asked. A sealed-bid,
second-price auction written in pure Gno, live on the Onyx testnet and settled
by rule with real transactions.

Testnet realm (gnoweb): https://onyx.testnets.gno.land/r/g1jntjtn86cve7uxwjaq0zx09ly3m5yzswgs62vq/auctionhouse3
Front end (reads the realm live off the chain): https://sneldao.github.io/vickrey/auction/
Film (26 s, narrated): https://youtu.be/lEfNt6TCYYE
Source, 13 tests, threat table: https://github.com/sneldao/vickrey

## Verify in 60 seconds

Open the front end. It reads `auctionhouse3` over the public RPC and shows three
things: the auction open for bids, the settled receipts, and a bid panel where
you type a price and the seal (sha256("amount|salt")) is computed in the
browser. Press "Open the commit form" and gnoweb opens with that commitment
already in the field — you attach the bond and sign. Nothing to hash by hand,
nothing to trust.

Then compare the numbers on that page with the realm itself. They are the same
chain state, not a screenshot.

## What is proven on chain

| Claim                                    | Evidence                                                                                                                                                                                                                                    |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Settled by rule, with real transactions  | `auctionhouse3` #2 (heights 1738998–1739013): three seals 2.5/3.5/1.5 GNOT, three reveals, the 1.5 GNOT bidder won and was paid the 2.5 GNOT second price, 1.5 GNOT refunded from the 4 GNOT ceiling                                        |
| Anyone can play, and anyone can settle   | `auctionhouse3` #3 (heights 1805263–1805355): opened, sealed twice, revealed and settled by three freshly generated addresses; `Close` was called by an address that held no bid. A 1.2 GNOT bid won and was paid the 2.5 GNOT second price |
| The mechanism prices something real      | `auctionhouse3` #1 is open now: photograph the last leaf on the Ridley Road plane tree (London E8) before it falls                                                                                                                          |
| The hard cases are enforced, not assumed | `auctionhouse` (heights 1732647–1733148): a silent seal forfeited its bond to the sponsor; a round where nobody revealed forfeited all seals and returned the escrow intact                                                                 |
| The numbers are measured, not estimated  | `vm/qstorage` reports 39,510 bytes → 3.95 GNOT of storage locked; broadcast receipts put a create at +3,902 bytes and a commit at +1,315–1,361                                                                                              |

## The mechanism

William Vickrey's 1961 sealed-bid, second-price auction, implemented natively
in Gno:

1. The sponsor escrows a payout ceiling (GNOT) and describes a task.
2. Bidders seal a price by publishing only `sha256("amount|salt")` — a
   commitment, nothing more. A bond binds the seal.
3. After the commit window the bids crack open together; nobody could tailor a
   bid to what they saw.
4. The lowest bid wins and is paid the second-lowest price. Bidding your honest
   cost is the dominant strategy — that is the point of the mechanism, and it
   is the point of the demo.
5. Silent seals forfeit their bonds to the sponsor; valid bidders are refunded;
   the sponsor gets the leftover escrow. Anyone may settle: there is no admin
   key anywhere in the settlement path.

## Hardening

The realm follows the Gno audit patterns: deterministic `Render` (no map-order
drift), no exported pointers into realm state, markdown-escaped user text,
user-call-only payment entry points, a `cur.IsCurrent()` guard on the money
path, one sealed bid per address, and a 64-bidder cap per auction. Each row of
the threat table names the test that covers it:
`realm/auctionhouse3/SECURITY.md`.

## What this is not

Testnet GNOT has no value. The addresses that settled #3 were generated for the
test; their GNOT was funded from our own testnet account, so #3 proves that any
address can play, not that strangers have. Nothing here is a token, an
investment, or a claim about payout privacy — reveals are public by
construction and the write-up says so.

The bridge back to the wider product is stated as direction, not as a shipped
integration: Vickrey is an evidence-conditioned settlement project, and this
realm is the pricing layer for the case where the internet cannot settle a
claim and a bounded field observation has to be bought.

## Hackathon requirements

Realm deployed and live on testnet ✓ (GPAS verdict: passed) · genuine Gno
component ✓ · public repo with README ✓ · demo video ✓ · front end a judge can
use without a wallet ✓

**Mainnet.** Deployment is prepared: `realm/README.md` holds the runbook with
measured numbers (30.1M gas simulated; storage deposit budgeted at 4 GNOT,
locked not spent) and the exact commands. It is funds-gated — the
2026-12-11 rule requires `gnoland-1`, and mainnet GNOT has no faucet. This line
will be replaced with the mainnet gnoweb link and realm path as soon as the
deployment lands.
```

## After filing

1. Keep the old BUIDL as-is; only the newest is judged.
2. When GNOT lands on `g1jn…62vq`, run the runbook and then replace the
   "Mainnet" paragraph with the two required lines at the **top** of Details:
   `Mainnet deployment link: …` and `Mainnet realm or package path: …`.
3. Point `apps/auction/app.js` at `gnoland-1` and redeploy Pages.

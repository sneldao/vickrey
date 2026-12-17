# Gnome Tavern — copy for the resubmission

> **Status: prepared, not filed.** The 2026-12-12 edit improved existing
> BUIDL 53849, but it did **not** follow the organizer's instruction that an
> improved version should be submitted **as a new build**. That is now treated
> as a process miss, not a completed step. Filing the new build is a
> DoraHacks action under the account holder's login, so it is left to the
> human. Everything below is paste-ready once the mainnet deployment lines are
> real.
>
> Deadline that matters: **2026-12-18 01:00 UTC**. No more organizer-funded
> batches will be sent. On 2026-12-17 the owner chose **not** to self-fund
> mainnet GNOT for this rescue window, so this copy is a contingency artifact,
> not an active instruction to file. If that decision changes, mainnet GNOT has
> to be acquired and transferred to the deployer address by the owner, and the
> two Mainnet lines at the top of the Details must be real before saving.

## Fields

**Title** — no "Gno" prefix:

```text
Vickrey — The Auction House
```

**One line**

```text
A wallet-native sealed-bid auction for bounded real-world tasks: sponsors escrow GNOT, observers seal prices in secret, and the lowest bid wins the second price on Gno.land.
```

**Links**

| Field   | Value                                                                                     |
| ------- | ----------------------------------------------------------------------------------------- |
| Video   | <https://youtu.be/lEfNt6TCYYE>                                                            |
| GitHub  | <https://github.com/sneldao/vickrey>                                                      |
| Website | <https://sneldao.github.io/vickrey/auction/>                                              |
| Realm   | <https://onyx.testnets.gno.land/r/g1jntjtn86cve7uxwjaq0zx09ly3m5yzswgs62vq/auctionhouse3> |

**Tags** — Crypto / Web3 · DeFi · DAO / Community · DeSci

> **Video handoff.** A replacement 60-second wallet-workflow cut exists locally
> at `docs/film/gnome-tavern/auctionhouse-v4-wallet-workflow.mp4` (ignored by
> git, so it will not appear on GitHub). Review and upload it, then replace the
> Video field and the `Film:` line below with the new YouTube URL. Until that
> happens the fields intentionally point at the existing public film.

## Details

Replace the first bracketed line with the real mainnet gnoweb URL before
filing. Both Mainnet lines must stay at the top, exactly in the organizer's
format.

```markdown
Mainnet deployment link: [REAL MAINNET GNOWEB URL — REQUIRED BEFORE FILING]
Mainnet realm or package path: gno.land/r/g1jntjtn86cve7uxwjaq0zx09ly3m5yzswgs62vq/auctionhouse3

The lowest bid wins — and is paid more than it asked. The Auction House is a
sealed-bid, second-price auction for bounded real-world tasks: a sponsor
escrows GNOT, observers seal what they would charge, and the chain settles the
winner without an operator.

Live app: https://sneldao.github.io/vickrey/auction/
Testnet realm: https://onyx.testnets.gno.land/r/g1jntjtn86cve7uxwjaq0zx09ly3m5yzswgs62vq/auctionhouse3
Source, tests, threat table: https://github.com/sneldao/vickrey
Film: https://youtu.be/lEfNt6TCYYE

## Judge it in 60 seconds

1. Open the live app and connect Adena. The app switches Adena to the Onyx
   testnet.
2. Open the faucet link for free test GNOT; the app copies your address.
3. Place a sealed bid on the open task, or open your own task auction from the
   same page. The seal is computed locally, the commit/reveal transactions are
   signed directly in Adena, and the app always attaches the same minimum bond
   so the deposit does not narrow down the bid.
4. No wallet? Press "Crack the wax" to replay a settled auction from chain
   state, then open the realm and compare the numbers. Nothing is a screenshot
   or a mock-up.

## What is proven on chain

| Claim                                   | Evidence                                                                                                                                                                                             |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Settled by rule, with real transactions | `auctionhouse3` #2 (heights 1738998–1739013): three seals 2.5/3.5/1.5 GNOT, three reveals, the 1.5 GNOT bidder won and was paid the 2.5 GNOT second price, 1.5 GNOT refunded from the 4 GNOT ceiling |
| Anyone can play, and anyone can settle  | `auctionhouse3` #3 (heights 1805263–1805355): opened, sealed twice, revealed and settled by three freshly generated addresses; `Close` was called by an address that held no bid                     |
| The mechanism prices something real     | `auctionhouse3` #1 is open: photograph the last leaf on the Ridley Road plane tree (London E8) before it falls                                                                                       |
| Hard cases are enforced, not assumed    | `auctionhouse` (heights 1732647–1733148): a silent seal forfeited its bond to the sponsor; a round where nobody revealed forfeited all seals and returned the escrow intact                          |
| Costs are measured, not estimated       | `vm/qstorage` reports 39,510 bytes; broadcast receipts put a create at +3,902 bytes and a commit at +1,315–1,361                                                                                     |

## The mechanism

William Vickrey's sealed-bid, second-price auction, implemented natively in
Gno:

1. The sponsor escrows a payout ceiling and describes a bounded task.
2. Bidders publish only `sha256("amount|salt")`. The app computes that seal in
   the browser and stores the salt locally.
3. After the commit window the bids open together; nobody can tailor a bid to
   what they saw.
4. The lowest bid wins and is paid the second-lowest price, so bidding honest
   cost is the dominant strategy.
5. Silent seals forfeit their bonds; valid bidders are refunded; the sponsor
   receives the leftover escrow. Anyone may settle — there is no admin key in
   the settlement path.

## Hardening

The realm follows the Gno audit patterns: deterministic `Render`, no exported
pointers into realm state, markdown-escaped user text, user-call-only payment
entry points, a `cur.IsCurrent()` guard on the money path, one sealed bid per
address, and a 64-bidder cap per auction. Each row of the threat table names
the test that covers it: `realm/auctionhouse3/SECURITY.md`.

## Honest limits

Testnet GNOT has no value. The addresses that settled #3 were generated for
the test and funded from our own testnet account, so #3 proves permissionless
access, not independent adoption. Payout privacy is not claimed: reveals are
public by construction. The bridge to the wider Vickrey/Reality Receipts
product is direction, not a shipped integration.

## Requirements

Realm deployed and live on testnet ✓ · genuine Gno component ✓ · public repo
with README ✓ · demo video ✓ · wallet-native front end ✓ · mainnet deployment
lines at the top of this page ✓
```

## After filing

1. Use the **new** BUIDL for judging; do not rely on edits to BUIDL 53849.
2. Confirm the two Mainnet lines are real and remain at the top of Details.
3. Point `apps/auction/app.js` at `gnoland-1` and redeploy Pages.
4. Add the new build link and outcome to `docs/STATUS.md`.

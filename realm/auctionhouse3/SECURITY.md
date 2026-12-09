# Security notes — the auction realm

_Threat table for the hardened release `realm/auctionhouse3` (the mainnet
candidate; the same mechanism as `../auctionhouse2`). Written for Gnome
Tavern judges and for the mainnet migration (premortem items A5/A6). Read
with [`auctionhouse3.gno`](auctionhouse3.gno)._

Applied audit-pattern changes in v3: public functions return strings, not
`*Auction` pointers; `Render` sorts bidders (no map-order drift); user text is
markdown-escaped; `Close` checks `cur.IsCurrent()`; bidders are capped at 64
per auction.

## Invariants

1. **Money moves only by the rule.** Every coin transfer out of the realm
   address is a `banker.SendCoins` executed inside `Close` (or nothing at
   all). There is no admin key, no keeper, no operator withdrawal path.
2. **A seal binds exactly one bidder to one commitment.** `bids[key]` with
   `key = bidder.String()`; one entry per address (`CommitBid` refuses
   duplicates). A bond attaches to every entry.
3. **Reveals cannot be forged or reused.** A reveal must reproduce the exact
   commitment (`sha256("<amount>|<salt>")`), within the reveal window, once.
4. **Settlement is total and deterministic.** Sort by `(amount, address)`;
   winner = first; pay = second amount (capped by escrow); every valid
   revealer refunded; every silent seal forfeited to the sponsor; leftover
   escrow to the sponsor. Runs at most once (`status` check first).

## Threat table

| Threat                        | Vector                                                          | Defense                                                                                                                                                     | Test                                                    |
| ----------------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| Sponsor bid manipulation      | Sponsor bids in own auction to move the second price            | `CommitBid` refuses the sponsor                                                                                                                             | `TestCommitBid` (sponsor-may-not-bid branch)            |
| Seal grinding / bid tailoring | A bidder waits for others' reveals, then bids to win by 1 ugnot | Impossible: reveals only accepted in the reveal window; commits closed before the first reveal is visible                                                   | window guards in `CommitBid`/`RevealBid`                |
| Late/sniped bids              | Committing after seeing reveals                                 | Phase check: commits only while `h <= commitEnd`, and `commitEnd < revealEnd` by construction                                                               | `TestCommitBid` window-closed branch                    |
| Reveal forgery                | Reveal with wrong preimage                                      | `commitmentOf(amount, salt)` must equal the stored commitment; a wrong attempt does not consume the seal (retry allowed within the window)                  | `TestRevealBid` mismatch branches                       |
| Double reveal                 | Claiming two prices                                             | `revealed` flag; second attempt aborts                                                                                                                      | `TestRevealBid` already-revealed branch                 |
| Bond-free griefing            | Committing with no money at stake                               | Bond is attached at commit time (`OriginSend` ≥ `depositMin`), forfeited if never validly revealed                                                          | `TestCommitBid` bond branch, `TestClose_NoValidReveals` |
| Escrow capture                | Caller taking others' deposits                                  | All sends are computed inside `Close` from recorded state; only the winner's price, refunds and forfeits leave                                              | `TestClose_*` balance assertions                        |
| Settlement hijack             | A non-sponsor calling `Close` early or twice                    | Anyone may call only after the reveal window; second call aborts                                                                                            | `TestClose_SecondPrice` (early + already-settled)       |
| Underpaid winner              | Escrow smaller than the second price                            | Payment capped at `escrow`; a bid above the ceiling is refused at reveal, so this only binds the boundary                                                   | `TestRevealBid_Guards`, `TestClose_BidCappedByEscrow`   |
| Salt brute force              | Recovering a sealed amount from the commitment                  | Bid space is enumerable, so the salt carries the entropy: minimum 16 characters enforced                                                                    | `TestRevealBid_Guards` short-salt branch                |
| Phantom payments              | Realm "sees" coins from a crafted caller                        | `requireUserCall`: `cur.Previous().IsUserCall()` — `OriginSend` describes a real receipt only for direct EOA calls (same pattern as the atomicswap example) | guard in `CreateAuction`/`CommitBid`                    |

## Known limits (open, deliberate)

- **Unbounded state.** `Auction.bids` grows with the bidder count; nothing
  prunes settled auctions. Bound the map (64) or archive closed auctions
  before mainnet — tracked in the premortem (A6). On testnet, with 3–5 bids
  per auction, this is not exploitable; on mainnet it would be a storage-rent
  griefing vector, not a fund-safety one.
- **Reveal-order leak.** Reveal transactions are public and sequential: the
  second revealer knows the first's price. This is inherent to on-chain
  commit–reveal; the commit window is what protects the _bids_, not the
  reveals. A serious market would use reveal batching or threshold
  decryption.
- **Time base.** Phases are block heights (`chain.ChainHeight()`), so they
  are consensus-safe but network-relative; a "day" is ~40–70k blocks on
  Onyx. The live auction uses a ~500k-block commit window (~2 weeks).
- **No oracle, no randomness.** The mechanism needs none; that is a feature.
  Anything that later adds randomness (e.g. tie-break by lottery instead of
  address order) must import a randomness source and re-review.

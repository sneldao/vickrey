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

## Storage and gas budget

Storage is a deposit of 100ugnot per byte, locked (not spent) when a message
adds state. It is paid **by the caller** out of the caller's own balance and
moved to a deposit address derived from the realm path
(`gno.DeriveStorageDepositCryptoAddr`); the realm's account is not charged. The
one exception is `addpkg`, where the publisher pays for the package itself.

The figures below are measured on Onyx, not estimated — `STORAGE DELTA` from
the broadcast receipt, and `vm/qstorage` for the running total:

| What                                   | Measured bytes | Deposit locked at 100ugnot/byte | Paid by      |
| -------------------------------------- | -------------- | ------------------------------- | ------------ |
| `CreateAuction` (one record + bid map) | 3,902          | 390,200 ugnot                   | the sponsor  |
| `CommitBid` (one `Bid` + map node)     | 1,315–1,361    | ~135,000 ugnot                  | that bidder  |
| `RevealBid` / `Close`                  | ~0             | 0 (value updates in place)      | nobody       |
| Package at `addpkg` (`.gno` + `_test`) | ~30,000        | ~3.0 GNOT                       | the deployer |

The package figure is the honest range read from the deployed realm
(`vm/qstorage` reports 39,510 bytes after three auctions and five bids, so the
deploy-time component is ~30,000 bytes). Simulate with
`gnokey maketx addpkg -simulate only` against the target network for the exact
number before deploying. Gas at the floor price (`1ugnot/1000gas`) is small: a
`CreateAuction` used 8.4 Mgas, a `CommitBid` ~8.4 Mgas. Note that the stated
`-gas-fee` is charged as given, so set it to `gas_wanted/1000` rather than
over-funding it, and pass `-max-deposit` (the flag is `-max-deposit`, not
`-deposit`) to cap the storage deposit per call.

The per-auction bid map is bounded at `maxBiddersPerAuction = 64`, so a single
auction cannot grow without limit — but at ~1.3 kB per bid that is ~85 kB, i.e.
~8.5 GNOT of locked deposit, before the cap bites. Nothing prunes settled
auctions: each keeps its record and bids, and that deposit stays locked until a
future version adds an archive path (premortem A6).

## Known limits (open, deliberate)

- **State is bounded per auction, not pruned.** `Auction.bids` is capped at
  `maxBiddersPerAuction = 64` (a 65th commit is rejected), so one auction
  cannot be grown without limit. Nothing prunes _settled_ auctions, though:
  each keeps its record and bids and the deposit stays locked. Measured cost is
  ~390k ugnot per auction and ~135k ugnot per bid, so the worst case is
  ~8.5 GNOT per auction. That is a storage-rent griefing vector, not a
  fund-safety one, and it is bounded per auction rather than unbounded; an
  archive path is tracked in the premortem (A6).
- **Deposit-size leak is constrained by the app, not yet by the realm.** The
  realm accepts any bond above the auction minimum, so a terminal user could
  choose a deposit correlated with their price. The judge-facing app always
  sends the auction minimum for every bid, making deposits uniform in the
  intended flow. Protocol-level fixed or banded bonds are a v4 design change;
  they are not silently retrofitted into immutable `auctionhouse3`.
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

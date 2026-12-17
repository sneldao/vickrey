# Status — what is live, and what is proven (2026-12-12)

This is the single honest table. Every row names its evidence; nothing here
claims more than the evidence shows. The map of the doc tree is
[README.md](README.md).

Two submissions were filed. **Gnome Tavern** is the active work. **QIE is
closed** — judged 2026-12-10, no award, kept only as a record.

## Gnome Tavern — the sealed-bid auction realm (active)

Submitted to DoraHacks ([BUIDL 53849](https://dorahacks.io/build/53849)),
status _submitted_ and registered under **Your Build** in the
[Gnome Tavern Hackathon](https://dorahacks.io/hackathon/gnome-tavern)
(submissions close 2026-12-18 01:00 UTC). The Build page stays editable until
judging.

| Claim                                                    | Status                                          | Evidence                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| -------------------------------------------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sealed-bid, second-price auction in pure Gno             | Live on Onyx testnet                            | `realm/auctionhouse3`: commit–reveal, GNOT escrow, bonds, forfeits, tie-break                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Five auctions settled by rule with real transactions     | Proven                                          | `auctionhouse` heights 1732647–1733148 (#2 paid the 3 GNOT second price and refunded 7; #1 forfeited a silent seal; #3 forfeited all seals and returned escrow intact), then the front-door `auctionhouse3`: #2 (heights 1738998–1739013) and #3 (heights 1805263–1805355)                                                                                                                                                                                                                                                                                                            |
| Hardened realm (front door)                              | Audited against patterns, threat table          | [`realm/auctionhouse3/SECURITY.md`](../realm/auctionhouse3/SECURITY.md): deterministic render, no pointer leaks, markdown escaping, `cur.IsCurrent` guard, 64-bidder cap                                                                                                                                                                                                                                                                                                                                                                                                              |
| Tests + lint                                             | 13/13 green, clean                              | `gno test ./...` in `realm/auctionhouse3`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Judge-facing front end, live chain reads                 | Improved in source, awaiting Pages deploy       | <https://sneldao.github.io/vickrey/auction/> — the public page still reflects the previous deploy until the repo is pushed. In source: direct Adena connection/network switching, local seal computation, direct commit/reveal signing, sponsor-created task auctions, settlement signing, onboarding/faucet checklist, uniform minimum-bond deposits, live chain reads, `gnokey` fallbacks, and a labelled snapshot fallback. CSS overflow-wrap fix verified: mobile viewport has zero horizontal overflow at 390px; .stats-note and #snapshot-note both use overflow-wrap: anywhere |
| Films                                                    | Three cuts, the vertical now public             | 59 s walkthrough <https://youtu.be/LL6YIwrm9B0>; 26 s narrated <https://youtu.be/lEfNt6TCYYE>; 15 s silent vertical <https://www.youtube.com/shorts/IZnXSQ0vfbw>                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Front door holds a real open auction + a settled receipt | Yes                                             | <https://onyx.testnets.gno.land/r/g1jntjtn86cve7uxwjaq0zx09ly3m5yzswgs62vq/auctionhouse3>                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Permissionless use, start to finish                      | Proven on the front door, not yet by a stranger | Auction #3 on `auctionhouse3` was opened, sealed (2 bids), revealed and settled at heights 1805263–1805355 by three freshly generated addresses; `Close` was called by the deployer key, which held no bid. Their GNOT was funded from our own testnet account, so it proves access, not independence. Public thread 2026-12-10 ([1](https://x.com/persidiandotcom/status/2130951268726145111), [2](https://x.com/persidiandotcom/status/2130951564408029276), [3](https://x.com/persidiandotcom/status/2130951765843480587)) still stands: an outsider's bid is the remaining proof  |
| Mainnet deploy                                           | **Not attempted for this deadline**             | 2026-12-11 rule update: prizes require `gnoland-1`. The testnet deployer `g1jn…62vq` received neither organizer batch and still has no mainnet account or GNOT as of 2026-12-17. On 2026-12-17 the owner chose not to self-fund mainnet GNOT for the rescue window. The prepared runbook remains in [`realm/README.md`](../realm/README.md#deploy-to-mainnet-gnoland-1)                                                                                                                                                                                                               |

Details: [GNO_TAVERN.md](GNO_TAVERN.md) · retention:
[GNO_RETENTION.md](GNO_RETENTION.md).

## QIE Hackathon 3.0 — Reality Receipts (closed, did not place)

Submitted 2026-11-29 in the AI + Autonomous Agents track; winners announced
2026-12-10 and we were not among them. Nothing here is developed further. What
we got wrong, measured against the projects that won:
[POSTMORTEM_QIE.md](POSTMORTEM_QIE.md).

- Interactive testnet demo: <https://vickrey.144.202.117.160.sslip.io/receipts/>
- Judge path: [JUDGES.md](JUDGES.md) · record: [QIE_SUBMISSION.md](QIE_SUBMISSION.md)
- Real-funds mainnet proof, both directions: escrow
  [`0x7d073fA7…`](https://mainnet.qie.digital/address/0x7d073fA73c8D3D0be7E28c7aA7A2753329B0438A),
  verify with `python3 scripts/verify_qie_proof.py`

The full QIE-era claim table, including the Zcash anchor and public-testnet
work, is preserved at [archive/STATUS-QIE-era.md](archive/STATUS-QIE-era.md).
Its "live" and "verified" claims certify that revision, not today's tree.

## What is actually open

1. **H9 — one real external bidder.** Still the proof that matters most. The
   wallet-native flow now removes the tooling excuse; what is left is one person
   with an Onyx key (links in [GNO_RETENTION.md](GNO_RETENTION.md)).
2. **H10 — mainnet deploy: closed for this deadline.** No organizer batch
   arrived, and the owner chose not to self-fund GNOT for the rescue window.
   The runbook remains ready if that decision changes.
3. **H11 — publish the improved build.** The wallet-native front end and docs
   are now pushed to `main` and deployed on GitHub Pages. What remains is the
   human handoff: review/upload the v4 film, then optionally file a **new**
   DoraHacks build using [GNO_SUBMISSION.md](GNO_SUBMISSION.md). Without
   mainnet that new build is documentation of the improvement, not a
   prize-eligible rescue.
4. **Keep the front door alive** through judging; monthly loop is in
   [GNO_RETENTION.md](GNO_RETENTION.md).

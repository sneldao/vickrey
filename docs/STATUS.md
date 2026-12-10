# Status — what is live, and what is proven (2026-12-10)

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

| Claim                                                    | Status                                 | Evidence                                                                                                                                                                                                                                                                              |
| -------------------------------------------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sealed-bid, second-price auction in pure Gno             | Live on Onyx testnet                   | `realm/auctionhouse3`: commit–reveal, GNOT escrow, bonds, forfeits, tie-break                                                                                                                                                                                                         |
| Three auctions settled by rule with real transactions    | Proven                                 | Heights 1732647–1733148; #2 paid the 3 GNOT second price and refunded 7; #1 forfeited a silent seal to the sponsor; #3 forfeited all seals and returned escrow intact                                                                                                                 |
| Hardened realm (front door)                              | Audited against patterns, threat table | [`realm/auctionhouse3/SECURITY.md`](../realm/auctionhouse3/SECURITY.md): deterministic render, no pointer leaks, markdown escaping, `cur.IsCurrent` guard, 64-bidder cap                                                                                                              |
| Tests + lint                                             | 13/13 green, clean                     | `gno test ./...` in `realm/auctionhouse`                                                                                                                                                                                                                                              |
| Judge-facing front end, live chain reads                 | Live                                   | <https://sneldao.github.io/vickrey/auction/> — reads the Onyx RPC, computes the bid commitment in-browser, prints the matching `gnokey` call, publishes activity counted from realm state, falls back to a labelled snapshot                                                          |
| Films                                                    | Three cuts, the vertical now public    | 59 s walkthrough <https://youtu.be/LL6YIwrm9B0>; 26 s narrated <https://youtu.be/lEfNt6TCYYE>; 15 s silent vertical <https://www.youtube.com/shorts/IZnXSQ0vfbw>                                                                                                                      |
| Front door holds a real open auction + a settled receipt | Yes                                    | <https://onyx.testnets.gno.land/r/g1jntjtn86cve7uxwjaq0zx09ly3m5yzswgs62vq/auctionhouse3>                                                                                                                                                                                             |
| External bids on the open auction                        | **None yet**                           | Public thread posted 2026-12-10 ([1](https://x.com/persidiandotcom/status/2130951268726145111), [2](https://x.com/persidiandotcom/status/2130951564408029276), [3](https://x.com/persidiandotcom/status/2130951765843480587)); the remaining requirement is a person with an Onyx key |
| Mainnet deploy                                           | **Not done**                           | Needs real mainnet GNOT — an owner decision, month 1                                                                                                                                                                                                                                  |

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

1. **H9 — one real external bidder.** The only lever that changes what a judge
   can see. The announcement thread is live; what is left is one person with an
   Onyx key (links in [GNO_RETENTION.md](GNO_RETENTION.md)).
2. **H10 — mainnet GNOT.** Month 1, owner-gated, real funds.
3. **Keep the front door alive** through judging; monthly loop is in
   [GNO_RETENTION.md](GNO_RETENTION.md).

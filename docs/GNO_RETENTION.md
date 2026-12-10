# Gnome Tavern — retention plan (months 3 and 6)

_Public plan for the Builder Retention Prize criteria. Companion to
[GNO_TAVERN.md](GNO_TAVERN.md) (submission) and the gitignored premortem.
Written 2026-12-09._

The upfront prize is not the prize that pays; the retention pool is. Its
criteria reward one loop: **the realm stays live, people use it, and one
other project builds on it.** This plan makes that loop real instead of
hopeful.

## The loop we run (monthly, starting month 1)

1. **A real task is posted as an auction** — one per month, from the owner's
   own life (field observations in London, photo/document micro-tasks), 2–5
   GNOT ceiling, 0.1–1 GNOT bond, 30-day commit window. This is not a demo:
   the task is real, the winner is paid, the receipt stays on chain.
2. **Two public updates per month** — one at task-open ("auction #N is
   open: here is the task and the mechanism"), one at settlement ("paid X to
   Y at the second price; here is the receipt"). Posted on X from
   @papajams and cross-posted to the Gno.land Discord.
3. **One mainnet deployment + a monthly release** — the realm and/or a
   companion package ships to `gnoland-1` in month 1; every month after, at
   least one release (code, docs, or new auction tooling) lands with a
   tagged change.

## Criteria → measurable plan

| Criterion (month 3 / month 6)                          | Plan                                                                                                                                                                                                                                                   |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Still live on mainnet at each checkpoint               | Month 1: deploy `auctionhouse3` (the hardened release) to `gnoland-1` with a small real escrow; keep the Onyx copy live as the test bed                                                                                                                |
| ≥ 1 release or mainnet deploy per month                | Monthly release log kept in `docs/STATUS.md` rows with commit refs                                                                                                                                                                                     |
| Checkpoint form (deployment link, demo, usage numbers) | A `docs/RETENTION_CHECKPOINT.md` update at each checkpoint with queries (`Count()`, auction IDs, tx hashes)                                                                                                                                            |
| 50 / 100 unique addresses                              | Auction participants + the outreach cohort (Questboard authors, Gno Discord builders) + a "bid on a real micro-task" call. Each real task aims for ≥ 5 independent bidders                                                                             |
| 500 / 1,500 realm-calling txs                          | Each real auction is ~8–12 txs (create, commits, reveals, close). 12 auctions over 6 months ≈ 120; the gap is filled by the monthly demo auctions run **by others** (see Adoption) and by one public "practice auction" per month that anyone can join |
| 20 / 50 monthly active addresses                       | Monthly active = bidders + sponsors + outreach cohort; track from the on-chain events (`bid_committed`, `auction_settled`)                                                                                                                             |
| Adoption: ≥ 1 other project imports or uses it         | `auctionkit` pure package published for imports + two outreach asks (below)                                                                                                                                                                            |
| Community 200 / 500 followers                          | X account with the monthly cadence; join/post in Gno.land Discord; every release links the realm                                                                                                                                                       |
| ≥ 2 public updates per month                           | The two posts above, mirrored to Discord                                                                                                                                                                                                               |

## Outreach asks (drafted, ready to send)

**To BriefFactory (Questboard) and edwinibnu97 (Gnome Tavern — Quest Board):**

> Your bounty board prices a bounty by hand — the poster guesses what a task
> is worth. There is a realm that prices it by market: sealed bids, second
> price, escrow[^1] by rule. Would you be open to a small integration demo —
> your board calls `CreateAuction` for a bounty's price, or links to a
> parallel auction — so both projects show a cross-realm market? I will do
> the integration work and write it up.

**To Gno.land Discord (#builders):**

> The Auction House — a sealed-bid, second-price auction realm (Vickrey 1961) is live on Onyx with real settled auctions and a hardening pass
> against the audit-pattern guide (deterministic render, no pointer leaks,
> bounded state, user-call guards). If your project needs price discovery
> for anything — bounties, grants, field work — it is one `CreateAuction`
> call. Feedback welcome.

## First public thread (live 2026-12-10)

Three posts, each with a card rendered from chain state. Posted from
[@persidiandotcom](https://x.com/persidiandotcom):

1. **The lowest bid wins. And is paid more than it asked.**
   <https://x.com/persidiandotcom/status/2130951268726145111>
2. **Auction #2, settled on chain** — 3.5 / 2.5 / 1.5 GNOT sealed, the 1.5 bid
   won and was paid the 2.5 second price.
   <https://x.com/persidiandotcom/status/2130951564408029276>
3. **The page computes the seal for you** → `/auction/#bid`, with the ask:
   _you'd be the first address from outside the realm to bid._
   <https://x.com/persidiandotcom/status/2130951765843480587>

**Post 4 — next settlement (draft):**

> Settled by rule: the 2 GNOT bid won and was paid 3 GNOT (the second
> price), bonds returned, escrow refunded on-chain.
> Receipt: [link]
> Next task opens [date]. Sealed bids only.

## Month 1 checklist (owner)

- [ ] Mainnet deploy of `auctionhouse3` (audit-pattern hardening included)
- [ ] Audit-pattern harness record in `realm/auctionhouse3/SECURITY.md`
- [x] X account set up / bio pointing at the realm; first post (2026-12-10,
      three-post thread linked above)
- [ ] Discord introduction posted
- [ ] First real micro-task auction opened (mainnet)
- [ ] Create the `docs/RETENTION_CHECKPOINT.md` skeleton with the query commands

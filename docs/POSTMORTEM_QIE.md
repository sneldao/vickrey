# Post-mortem — QIE Hackathon 3.0 (result: did not place)

_2026-12-10. Outcome: no award. Published winners are listed below with the
evidence we could verify. Where something is a builder's own claim rather than
a public page we could open, it says so._

## The field

107 projects submitted, 975 builders signed up. $17,000 across three overall
places, five track prizes, and three special awards. The brief was explicit and
unusual: **"Build the Company, not the Demo."** Deploy on QIE **mainnet**, launch
to real users, prove traction in 90 days. Half of every prize is held back
against three traction milestones.

One fact worth reading twice: the **$2,500 Most Traction award was not given**
("no entry justified the most traction prize"). Across 107 mainnet submissions,
nobody cleared whatever bar the judges set for real usage. That should temper
any conclusion that we lost to a wave of thriving startups.

## What won

| Place        | Project                                                                                                                                                  | What it is                                                                                                                                                                                                        | Verified?                                                                               |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| 1st ($5,000) | **Veriga** <https://veriga.xyz/>                                                                                                                         | Every cash or crypto sale becomes a **customer-cosigned receipt on QIE**; the receipt history becomes a trust score lenders can recompute; the score unlocks working capital that repays itself from future sales | Live mainnet, open pages, public traction page, merchant testimonials, ISO 20022 export |
| 2nd ($3,000) | **Landfall**                                                                                                                                             | Chain abstraction for onboarding — "you shouldn't need to understand bridges, gas tokens, or multiple blockchains just to use an application"                                                                     | Builder's public post; no public product page found                                     |
| 3rd ($2,000) | **Tapname** <https://tapname.vercel.app/>                                                                                                                | "Pay anyone by name, with your face." A `.qie` name becomes a payment page; Face ID or fingerprint is the key; no wallet, no seed phrase, no gas; 1% fee; every payment is a numbered public receipt              | Live mainnet; **59 payments with public receipts** readable from the page; open source  |
| Track        | **Todoku** <https://todokupay.xyz> (Commerce), **Qarta Pay** (DeFi), **Showmark** (Consumer), **Verum** (Dev Infra)                                      | Payments, DeFi, consumer, tooling                                                                                                                                                                                 | Live links published by the organisers                                                  |
| Special      | **QIE Yap** <https://qie.yap.onenov.xyz> (Community Choice, $1,000) — social feed, tipping in QIE, on-chain reputation; **Kawal** (Best Student, $1,000) |                                                                                                                                                                                                                   | Live                                                                                    |

No AI + Autonomous Agents track winner appears in the published list — the
public enumeration covers Community Choice, Best Student, and four of the five
tracks. We are not going to read meaning into an absence, but it does mean we
should not conclude that the AI track was won by something categorically
better than us.

## Veriga is our thesis, executed as a company

This is the uncomfortable part and the most useful part.

Reality Receipts argued: a real-world event gets a signed record; the record
becomes evidence; evidence conditions payment. Veriga shipped: a real-world
sale gets a customer-cosigned record; the record becomes a score; the score
unlocks capital. Same primitive. Different commercial instinct.

|               | Reality Receipts (us)                                         | Veriga (1st)                                          |
| ------------- | ------------------------------------------------------------- | ----------------------------------------------------- |
| The event     | A field observation, usually asserted by our own demo adapter | A cash sale, cosigned by the actual customer          |
| The evidence  | Ed25519 seal + memo anchor; **stronger cryptographically**    | A tap on the customer's phone; **real**               |
| Who it serves | Nobody yet — a platform looking for a user                    | Small shops in Nigeria, with testimonials on the page |
| Mainnet       | Operator-run proof, public demo testnet-only                  | Live product, every receipt on mainnet                |
| The loop      | Verify a receipt                                              | Record sale → score → borrow → repay from next sales  |
| The sentence  | "Receipts for real life"                                      | "Every sale becomes credit."                          |

Our own archived status table already said the thing that decided this:
_"No live satellite, sensor or external evidence provider is connected. Remote
context is never cryptographic proof."_ Stronger cryptography around a synthetic
event loses to weaker cryptography around a real one. Judges in a
company-building hackathon read evidence of life, not of rigor.

## The five official criteria, scored honestly

| Criterion                 | Our position                                                              | What the winners did                                                                           |
| ------------------------- | ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Originality & innovation  | Genuinely novel: evidence-conditioned escrow with cryptographic receipts  | Novel in a narrower way, but legible in one sentence                                           |
| Real-world usefulness     | A platform whose end user was never named                                 | One named user with one recurring pain                                                         |
| Product quality & UX      | Strong on the demo surface, but gated by a workspace/operators            | "No app. No wallet. No fee." — one tap                                                         |
| QIE ecosystem integration | Escrow only. QIE Wallet/ID integration: **"Not built"** in our own table. | `.qie` names, QUSDC, QIEDEX, Oracle, QIE ID — the exact things the rules gave bonus points for |
| User adoption potential   | A stated direction, zero users                                            | Live pages, testimonials, and — for Tapname — 59 real payments on chain                        |

## Six findings, and what each one changes

1. **We shipped a platform; the winners shipped a product.** Field client,
   explorer, ledger, anchor service, receipts service, contracts, films — a lot
   of surface, every piece defensible, none of it the thing a judge could use in
   sixty seconds. Winners had one page and one verb.
   → _Narrow the next submission to one workflow a stranger can complete alone._

2. **"Mainnet only" was the stated rule and we answered it with an operator-run
   proof plus a testnet demo.** The public interactive path — the one a judge
   clicks — was testnet by design, and our own docs say so. This alone likely
   cost us the track before quality was discussed.
   → _If the rules say mainnet, the thing the judge touches is on mainnet. No
   exceptions, no "operator-controlled"._

3. **Traction was a scored dimension and a $2,500 award, and we had zero.** We
   knew this before submitting; the submission itself contained no user.
   → _One real external user beats any amount of polish. This is H9 on the
   current project, and it is the same mistake in a new costume._

4. **We explained the architecture; they explained the benefit.** Our films open
   on mechanism ("sealed bids, second price"). Veriga opens on "Every sale
   becomes credit." Tapname on "Pay anyone by name, with your face."
   → _The first sentence must be a benefit a stranger can repeat, not a
   mechanism they must learn._

5. **Ecosystem integration was explicitly bonus-scored and we skipped it.** QIE
   Wallet, QIE ID, QUSDC, QIEDEX, Oracles — "not built" in our own table.
   Winners wired themselves into the host chain's primitives and got the credit.
   → _On Gno, the equivalents are the gnoweb render, the Gno address/name
   surface, and native GNOT — use them visibly, not just correctly._

6. **Our honesty discipline was right, and it was also a liability at the
   surface.** We published every limitation; that is the correct engineering
   behaviour and it stays. But a limitation stated in paragraph nine reads to a
   judge as a missing feature, while the same limitation unmentioned reads as a
   complete product. The fix is sequencing, not silence: lead with what works
   and where it runs, then disclose.
   → _Keep the disclosure. Move it below the fold, never out of the document._

## What we are not concluding

- **Not** "the idea was wrong." The 1st-place project is our thesis with a
  customer attached.
- **Not** "we need more features." We had more features than the winners.
- **Not** "the judges were unfair." The rules were published in August; we read
  them and optimised for a different rubric.

## What carries into Gnome Tavern (still open, judged separately)

The auction submission is the chance to apply this while it still counts:

1. **One external bidder (H9).** Now it is not a nice-to-have; it is the
   dimension we demonstrably lost on. One person with an Onyx wallet, bidding
   once, changes the artefact.
2. **Lead with the benefit, not the mechanism.** In the BUIDL description, the
   front end hero, and the first two seconds of any film: _the lowest bid wins
   and is paid more than they asked_. The second-price rule is the proof, not
   the pitch.
3. **Put the live numbers on the page.** Auctions settled, bids sealed, GNOT
   moved, distinct bidders — read from chain, with the method stated. Veriga
   publishes its traction and excludes its own wallets; that is the standard.
4. **Use the host ecosystem visibly.** gnoweb render is already there; make the
   realm page the product, not a viewer for one.
5. **Keep the disclosure, keep the receipts, keep the rigour.** It was never the
   problem. It was just never the headline.

The honest summary: we built the better instrument and lost to the better
company. The mechanism survived the comparison intact; the distribution,
mainnet surface, and named user did not.

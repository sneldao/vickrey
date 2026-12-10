# QIE Hackathon judges — Reality Receipts proof guide

> **This submission is closed.** QIE Hackathon 3.0 concluded on 2026-12-10 and
> this entry did not place — see [POSTMORTEM_QIE.md](POSTMORTEM_QIE.md). This
> page is kept as the record of what was filed. The active project in this repo
> is the Gno.land auction — [STATUS.md](STATUS.md) ·
> [GNO_TAVERN.md](GNO_TAVERN.md).

This page is the fastest path to evaluate the hackathon submission. It separates
the interactive testnet demo from the completed real-funds mainnet proof and
shows how to verify the proof independently.

## Submission at a glance

- **Project:** Reality Receipts by Vickrey
- **Track:** AI + Autonomous Agents
- **Repository:** <https://github.com/sneldao/vickrey>
- **Interactive public demo:** <https://vickrey.144.202.117.160.sslip.io/receipts/>
- **Product video:** [99-second narrated walkthrough](https://vickrey.144.202.117.160.sslip.io/reality-receipts-demo.mp4)
- **Mainnet contract:** [`0x7d073fA73c8D3D0be7E28c7aA7A2753329B0438A`](https://mainnet.qie.digital/address/0x7d073fA73c8D3D0be7E28c7aA7A2753329B0438A)
- **Mainnet proof receipt:** <https://vickrey.144.202.117.160.sslip.io/receipts/?receipts=%2Fmainnet&challenge=1f09b25e-fcbb-4b88-aa61-d0c119129093>
- **Raw public proof JSON:** <https://vickrey.144.202.117.160.sslip.io/mainnet/v1/receipts/1f09b25e-fcbb-4b88-aa61-d0c119129093>

The interactive demo uses QIE testnet so anyone can run the workflow without
spending real funds. The mainnet proof is deliberately read-only in public:
real-funds mutation routes are operator-controlled and are not exposed through
the public demo credentials.

## What was built for this hackathon

Reality Receipts is an agent-initiated physical-world verification loop. An
agent posts one bounded public-safe claim, checks remote context first, escrows
a fixed QIE bounty, receives a sealed-evidence commitment, applies an explicit
verifier policy, resolves the escrow, and emits a redacted public receipt.

The net-new hackathon slice includes:

- a native-QIE Solidity escrow contract;
- a web3 backend settlement adapter;
- immutable chain-event receipt records;
- an operator-controlled mainnet proof runner;
- a network-aware browser receipt UI;
- public testnet deployment;
- one completed real-funds QIE mainnet proof.

The earlier Vickrey sealed-record primitive predates this hackathon and is
disclosed as prior work. See the prior-work disclosure in
[docs/QIE_SUBMISSION.md](QIE_SUBMISSION.md).

## Real mainnet proofs: evidence decides the money in both directions

Two completed mainnet proofs demonstrate the core economic claim: the same
workflow, with opposite evidence outcomes, moves real QIE in opposite
directions. The accepted proof pays the observer; the rejected proof refunds
the sponsor **in the same resolution transaction**. The escrow is not a one-way
payment rail — the evidence outcome, not operator generosity, determines
settlement.

### Proof 1 — accepted: observer paid

Challenge `1f09b25e-fcbb-4b88-aa61-d0c119129093` completed on QIE mainnet,
chain ID 1990, on 2026-11-29. The observer was paid **0.001 real QIE**.

| Step                             | Transaction                                                                                                                                                               | RPC-verified result          |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| Escrow created                   | [`0x3d92bb1b17b1e77fa4c272707fe98c3112951cf4f573be2d8c01171e288a77a7`](https://mainnet.qie.digital/tx/0x3d92bb1b17b1e77fa4c272707fe98c3112951cf4f573be2d8c01171e288a77a7) | status `0x1`, block 12258702 |
| Evidence commitment submitted    | [`0x1ebc8e0bcaeb0e468cb5f0ba650859b7decd68c64dd94dc2578d2b09370760b6`](https://mainnet.qie.digital/tx/0x1ebc8e0bcaeb0e468cb5f0ba650859b7decd68c64dd94dc2578d2b09370760b6) | status `0x1`, block 12258704 |
| Verdict resolved / observer paid | [`0x7b299c21130a87e62f8cd45a4b7e6a088f4ee6c12383783c86f1b3a7ea1df399`](https://mainnet.qie.digital/tx/0x7b299c21130a87e62f8cd45a4b7e6a088f4ee6c12383783c86f1b3a7ea1df399) | status `0x1`, block 12258706 |

Important receipt identifiers:

- criteria hash: `13e5557a2cd2ef558af7a5d6dbf0805256eff92f868c46538a1eec02fdbe7afd`
- evidence commitment: `90902390816363829a78390f41940bb59825bf1945e899926d17f15525a5511d`
- accepted verdict: `80a1cdfa-a4a6-4b82-aa75-b0fabaa29f56`
- sponsor/operator/verifier: `0xb96232679f3688F7e3450Ac34f3e2C456F50B3DA`
- observer/payout recipient: `0x4E1Ea6C972029373671a4C7f0A5a076363Fd8eE3`

### Proof 2 — rejected: sponsor refunded

Challenge `5d5d7847-93e5-458c-af6a-02f48004b41b` completed on QIE mainnet on
2026-11-30. The observer reported the notice absent (`not_observed`), the
policy rejected the claim, and the resolution transaction returned the
**0.001 real QIE** escrow to the sponsor. Public receipt:
<https://vickrey.144.202.117.160.sslip.io/receipts/?receipts=%2Fmainnet&challenge=5d5d7847-93e5-458c-af6a-02f48004b41b>

| Step                              | Transaction                                                                                                                                                               | RPC-verified result |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| Escrow created                    | [`0x580dd2b9bfc3699b7ccd3742b3b87f41a406681b7d8728cedf68c534fc58b89b`](https://mainnet.qie.digital/tx/0x580dd2b9bfc3699b7ccd3742b3b87f41a406681b7d8728cedf68c534fc58b89b) | status `0x1`        |
| Evidence commitment submitted     | [`0x628f8b47685338236ff6a5b6d4539b1a28b6945d86bc209b9abf58d1e6f80fa0`](https://mainnet.qie.digital/tx/0x628f8b47685338236ff6a5b6d4539b1a28b6945d86bc209b9abf58d1e6f80fa0) | status `0x1`        |
| Verdict resolved / sponsor refund | [`0xb9279388db3b7c14c22a78ec3328a58547b3657ba15f14df5b623988019cfce6`](https://mainnet.qie.digital/tx/0xb9279388db3b7c14c22a78ec3328a58547b3657ba15f14df5b623988019cfce6) | status `0x1`        |

The rejected proof's settlement operation is `refund` with the sponsor as
recipient, verifiable both in the public receipt JSON and in the
`ChallengeResolved` event's `paidTo` field.

### Proof 3 — accepted again: repeatability

Challenge `0cb0a9a7-f744-4685-be25-de724a83571d` — a distinct claim (riverside
pier safety notice) with its own criteria — completed on QIE mainnet on
2026-11-30 with an accepted verdict, paying the observer a further 0.001 real
QIE. Public receipt:
<https://vickrey.144.202.117.160.sslip.io/receipts/?receipts=%2Fmainnet&challenge=0cb0a9a7-f744-4685-be25-de724a83571d>

| Step                               | Transaction                                                                                                                                                               |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Escrow created                     | [`0x753b73fcd352115e9c71a9d41e61704a0f7e82e759ff92b250990bdbe3ec2f8a`](https://mainnet.qie.digital/tx/0x753b73fcd352115e9c71a9d41e61704a0f7e82e759ff92b250990bdbe3ec2f8a) |
| Evidence commitment submitted      | [`0xf02e9d631295f2a811fa7e1b8cb603f18d5055d299919c801e657c3c0152a9af`](https://mainnet.qie.digital/tx/0xf02e9d631295f2a811fa7e1b8cb603f18d5055d299919c801e657c3c0152a9af) |
| Verdict resolved / observer payout | [`0x0ebea97ef6b6ea6d87113789f2725c41e908cddc685ecb0262697ed60f6bf6c4`](https://mainnet.qie.digital/tx/0x0ebea97ef6b6ea6d87113789f2725c41e908cddc685ecb0262697ed60f6bf6c4) |

Repeatability matters: the accepted outcome is not a one-off artifact of a
single scripted run, and each challenge binds its own distinct criteria hash.

## Independent verification

The repository includes a standard-library-only verifier. It does not use the
service's private keys or backend database. It fetches the public receipt,
queries the public QIE mainnet RPC endpoint, checks all three transaction
receipts, decodes the emitted contract events, confirms the settlement direction
matches the verdict (accepted pays the observer, rejected refunds the
sponsor), and checks the current escrow state against the matching criteria
hash, commitment, observer, proof hash, and amount.

From the repository root:

```bash
python3 scripts/verify_qie_proof.py
```

Expected final output:

```text
PASS: QIE mainnet Reality Receipts proofs independently verified (3/3)
```

This is especially useful if the explorer UI intermittently reports a
transaction page as unavailable: the verifier uses transaction receipts and
contract state through JSON-RPC rather than relying on explorer rendering.

## Five-minute evaluation path

1. Open the [interactive demo](https://vickrey.144.202.117.160.sslip.io/receipts/).
2. Read the mainnet proof panel at the top and open the public mainnet receipt.
3. Run the testnet workflow once with the prefilled public-safe claim.
4. Inspect the generated testnet receipt and its three explorer links.
5. Open the mainnet contract and three mainnet transaction links above.
6. Run `python3 scripts/verify_qie_proof.py` locally.
7. Read the limitations below before scoring the claims.

## How Reality Receipts differs from adjacent infrastructure

Judges evaluating originality will reasonably ask why this is not already
solved. The honest answer, by category:

- **Data oracles (Chainlink, Pyth, API3):** transport data that already exists
  somewhere — price feeds, API responses, sensor streams. Reality Receipts is
  for the case where the data does not exist yet: a bounded observation must be
  created in the physical world, and someone must be paid for creating it.
  Complementary, not competitive; an oracle could be one remote-evidence input.
- **Optimistic oracles and dispute layers (UMA, Kleros):** adjudicate claims
  after evidence is already available and publicly reviewable. They do not
  source the evidence, bound the field task, protect sensitive raw captures, or
  pay an observer. A dispute layer could eventually sit above Reality Receipts
  as independent adjudication; today the verifier is an explicit operator
  policy, disclosed as a limitation.
- **Agent payment rails (x402 and similar):** move money machine-natively but
  say nothing about whether payment is warranted. Reality Receipts is the
  evidence-conditioned counterpart: settlement happens because a committed
  evidence outcome satisfied an explicit policy, demonstrated on mainnet in
  both directions.
- **Crowdsourced field-data platforms (Premise, Field Agent, gig marketplaces):**
  operate centralized labor networks with opaque quality control and no
  cryptographic receipts. They are not agent-native, offer no escrow binding,
  and produce platform-internal answers rather than publicly verifiable
  settlement proofs.
- **Media-authenticity tooling (Truepic, C2PA):** proves how and when a capture
  was made, but not whether a claim about the world should settle money.
  Capture authentication is a future input to Reality Receipts, not a
  substitute for evidence-conditioned settlement.
- **Continuous DePIN networks (Hivemapper and similar):** collect streaming
  physical data passively at scale. Reality Receipts is the inverse: episodic,
  claim-specific, on-demand verification of one bounded question.

What Reality Receipts uniquely combines — and what the mainnet proofs
demonstrate — is: a machine-readable claim with escrowed bounty, a bounded
field task, a sealed-evidence commitment that keeps raw observations off the
service, an explicit signed verdict policy, and settlement that moves real
value in the direction the evidence dictates, producing a shareable public
receipt that anyone can independently re-verify against chain state.

The broader market validation is worth noting honestly: independent builders
on other chains are converging on agent-commissioned physical verification.
Reality Receipts' differentiating bet within that emerging category is
privacy-preserving selective disclosure plus settlement-linked receipts — not
merely photos reviewed by an AI behind a centralized service.

## Honest limitations

- Remote evidence in this hackathon slice is deterministic synthetic context,
  not a live satellite, sensor, or web-evidence provider.
- The service receives a sealed-record commitment and bounded public metadata,
  not the raw observation. It does not verify the commitment against raw bytes.
- The verifier is an explicit local/operator policy, not independent
  adjudication.
- QIE resolution is operator-controlled in this MVP. The contract moves escrow;
  it does not decide truth.
- Observer submission is relayed by the operator through `submitEvidenceFor`.
  Direct observer wallet submission exists in the contract but is not the
  browser demo path.
- Unresolved escrow is recoverable only through the contract expiry/refund path.
- QIE Wallet, QIE ID, and reputation integration are future work, not claimed
  here.

## Why QIE is integral

QIE is not a passive hash notary in this system. The QIE contract holds the
bounty escrow, binds the criteria hash and evidence commitment to the challenge
lifecycle, and moves real native QIE when the operator resolution is accepted,
rejected, or refunded. The receipt is a commerce receipt: it links evidence
commitments and policy decisions to the settlement transactions that moved
value.

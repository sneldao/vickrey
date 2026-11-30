# QIE Hackathon judges — Reality Receipts proof guide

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

## Real mainnet proof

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

## Independent verification

The repository includes a standard-library-only verifier. It does not use the
service's private keys or backend database. It fetches the public receipt,
queries the public QIE mainnet RPC endpoint, checks all three transaction
receipts, decodes the emitted contract events, and confirms the current escrow
state is `Resolved/Accepted` with the matching criteria hash, commitment,
observer, proof hash, and amount.

From the repository root:

```bash
python3 scripts/verify_qie_proof.py
```

Expected final output:

```text
PASS: QIE mainnet Reality Receipts proof independently verified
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

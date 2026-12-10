# QIE hackathon submission package — Reality Receipts

> **Result: closed, did not place.** QIE Hackathon 3.0 concluded on
> 2026-12-10 with no award for this entry. This document is the record
> of what was filed. Read [POSTMORTEM_QIE.md](POSTMORTEM_QIE.md) for what
> the winning projects did and what we are changing.

Checkpoint: 2026-11-29. This file is the submission checklist for the
QIE Mainnet Hackathon 3.0 deadline on 2026-11-30 at 23:59 CET.

## Project statement

Reality Receipts is an agent-initiated physical-world verification loop. The
agent first checks remote context. When that context is insufficient, it funds
a bounded public-safe field task, receives only a sealed-record commitment and
public metadata, applies an explicit verifier policy, and settles the bounty on
QIE. The public receipt links the criteria hash, evidence commitment, verdict
and chain transactions without publishing the raw observation.

Primary track: AI + Autonomous Agents. Secondary fit: Commerce & Real World.

## Live testnet demo

- Demo: <https://vickrey.144.202.117.160.sslip.io/receipts/>
- Network: QIE testnet, chain ID 1983 (`0x7bf`)
- Settlement token: test QIE; `real_funds=false`; no economic value
- Escrow contract, source verified on the explorer: [`0xb5BAEF1117B00D1B230Bf806EBFb3FEe5F7c96Ee`](https://testnet.qie.digital/address/0xb5BAEF1117B00D1B230Bf806EBFb3FEe5F7c96Ee)
- Contract deployment transaction: [`0x72c82e326b1aa9c9e5e855e14530e43585497338234cb61d078be65d6ff659fe`](https://testnet.qie.digital/tx/0x72c82e326b1aa9c9e5e855e14530e43585497338234cb61d078be65d6ff659fe)
- Operator/sponsor demo wallet: `0xC40433804A5A5b61610a7b8c55749F41Bc1aBA86`
- Observer demo wallet: `0xC038De41A383fF37b85a512930654a3C68CC2A7c`

## Public end-to-end smoke run, 2026-11-25

Challenge `e9365963-b3c1-44ec-8063-22c0b83f61bf` completed through the public
browser demo. The receipt is available from the demo lookup by challenge ID.

1. Challenge escrow created, 0.001 test QIE:
   [`0x5e7dfdfae410725e29ca366adf168417e522234163e16db46a6cf51dcb89595a`](https://testnet.qie.digital/tx/0x5e7dfdfae410725e29ca366adf168417e522234163e16db46a6cf51dcb89595a)
2. Sealed-evidence commitment submitted for the observer:
   [`0x7f44071a759cfc2387724b716b53d9eee5daf4a0b7afa7906be69f9ee2bcb260`](https://testnet.qie.digital/tx/0x7f44071a759cfc2387724b716b53d9eee5daf4a0b7afa7906be69f9ee2bcb260)
3. Verdict resolution paid the observer 0.001 test QIE:
   [`0x230e79a3d873694cf00ca54bacb3e5220cc35e911eed35b35507bf8ec8e9ae6c`](https://testnet.qie.digital/tx/0x230e79a3d873694cf00ca54bacb3e5220cc35e911eed35b35507bf8ec8e9ae6c)

The browser smoke run verified that the public page loads the same-origin API,
uses the deterministic field-path demo provider, creates exactly
1,000,000,000,000,000 wei, displays the public receipt, and renders all three
transaction explorer links.

## QIE mainnet proof, 2026-11-29

The required real-funds proof is complete on QIE mainnet, chain ID 1990 (`0x7c6`).
The mainnet contract is separate from the public interactive testnet contract.

- Mainnet escrow contract, source verified on the explorer: [`0x7d073fA73c8D3D0be7E28c7aA7A2753329B0438A`](https://mainnet.qie.digital/address/0x7d073fA73c8D3D0be7E28c7aA7A2753329B0438A)
- Contract deployment transaction: [`0xc870d1d6f9061184d8638efd5fb3abcf3a38a3d79fc10f190bbf8f7af923ada0`](https://mainnet.qie.digital/tx/0xc870d1d6f9061184d8638efd5fb3abcf3a38a3d79fc10f190bbf8f7af923ada0), status `0x1`, block 12258632
- Mainnet operator/sponsor: `0xb96232679f3688F7e3450Ac34f3e2C456F50B3DA`
- Mainnet observer/payout recipient: `0x4E1Ea6C972029373671a4C7f0A5a076363Fd8eE3`
- Read-only public health: <https://vickrey.144.202.117.160.sslip.io/mainnet/healthz>
- Public proof receipt UI: <https://vickrey.144.202.117.160.sslip.io/receipts/?receipts=%2Fmainnet&challenge=1f09b25e-fcbb-4b88-aa61-d0c119129093>
- Raw public proof receipt JSON: <https://vickrey.144.202.117.160.sslip.io/mainnet/v1/receipts/1f09b25e-fcbb-4b88-aa61-d0c119129093>

Challenge `1f09b25e-fcbb-4b88-aa61-d0c119129093` completed with a 0.001 QIE
observer payout. Its criteria hash is
`13e5557a2cd2ef558af7a5d6dbf0805256eff92f868c46538a1eec02fdbe7afd`; the sealed
evidence commitment is
`90902390816363829a78390f41940bb59825bf1945e899926d17f15525a5511d`; the accepted
verdict is `80a1cdfa-a4a6-4b82-aa75-b0fabaa29f56`.

1. Challenge escrow created, 0.001 real QIE:
   [`0x3d92bb1b17b1e77fa4c272707fe98c3112951cf4f573be2d8c01171e288a77a7`](https://mainnet.qie.digital/tx/0x3d92bb1b17b1e77fa4c272707fe98c3112951cf4f573be2d8c01171e288a77a7), status `0x1`, block 12258702
2. Sealed-evidence commitment relayed for the observer:
   [`0x1ebc8e0bcaeb0e468cb5f0ba650859b7decd68c64dd94dc2578d2b09370760b6`](https://mainnet.qie.digital/tx/0x1ebc8e0bcaeb0e468cb5f0ba650859b7decd68c64dd94dc2578d2b09370760b6), status `0x1`, block 12258704
3. Verdict resolution paid 0.001 real QIE to the observer:
   [`0x7b299c21130a87e62f8cd45a4b7e6a088f4ee6c12383783c86f1b3a7ea1df399`](https://mainnet.qie.digital/tx/0x7b299c21130a87e62f8cd45a4b7e6a088f4ee6c12383783c86f1b3a7ea1df399), status `0x1`, block 12258706

## Second mainnet proof — evidence-conditioned refund, 2026-11-30

To demonstrate that settlement direction follows the evidence rather than the
operator, a second controlled proof ran the identical workflow with a
`not_observed` outcome. Challenge `5d5d7847-93e5-458c-af6a-02f48004b41b` was
rejected by the explicit policy and the resolution transaction refunded the
0.001 real QIE escrow to the sponsor. Public receipt:
<https://vickrey.144.202.117.160.sslip.io/receipts/?receipts=%2Fmainnet&challenge=5d5d7847-93e5-458c-af6a-02f48004b41b>

1. Challenge escrow created, 0.001 real QIE:
   [`0x580dd2b9bfc3699b7ccd3742b3b87f41a406681b7d8728cedf68c534fc58b89b`](https://mainnet.qie.digital/tx/0x580dd2b9bfc3699b7ccd3742b3b87f41a406681b7d8728cedf68c534fc58b89b)
2. Sealed-evidence commitment relayed for the observer:
   [`0x628f8b47685338236ff6a5b6d4539b1a28b6945d86bc209b9abf58d1e6f80fa0`](https://mainnet.qie.digital/tx/0x628f8b47685338236ff6a5b6d4539b1a28b6945d86bc209b9abf58d1e6f80fa0)
3. Verdict resolution refunded 0.001 real QIE to the sponsor:
   [`0xb9279388db3b7c14c22a78ec3328a58547b3657ba15f14df5b623988019cfce6`](https://mainnet.qie.digital/tx/0xb9279388db3b7c14c22a78ec3328a58547b3657ba15f14df5b623988019cfce6)

A third proof — challenge `0cb0a9a7-f744-4685-be25-de724a83571d`, a distinct
riverside-pier claim — completed accepted the same day, paying the observer a
further 0.001 real QIE (resolution
[`0x0ebea97ef6b6ea6d87113789f2725c41e908cddc685ecb0262697ed60f6bf6c4`](https://mainnet.qie.digital/tx/0x0ebea97ef6b6ea6d87113789f2725c41e908cddc685ecb0262697ed60f6bf6c4)),
demonstrating repeatability with independently bound criteria.

`python3 scripts/verify_qie_proof.py` now verifies all three proofs (two
accepted payouts and one rejected refund) in one run.

## Competitive positioning for judges

The category-by-category differentiation analysis (oracles, dispute layers,
agent payment rails, crowdsourced field platforms, media-authenticity tooling,
DePIN) is maintained in [JUDGES.md](JUDGES.md#how-reality-receipts-differs-from-adjacent-infrastructure).
The short version: Reality Receipts is not a data oracle, dispute layer,
payment rail or gig marketplace — it is evidence-conditioned physical-world
settlement with privacy-preserving commitments and independently verifiable
receipts. The two-direction mainnet proof pair is the differentiating evidence.

The public `/mainnet/` surface is deliberately read-only. Real-funds mutation
routes are bound to localhost on the deployment host and require strong
operator-held bearer credentials.

## Implemented hackathon slice

- `services/receipts/contracts/src/RealityReceiptsEscrow.sol` — minimal native
  QIE escrow: fixed bounty, criteria hash, expiry, one evidence commitment,
  operator resolution, payout/refund, expired-unresolved refund path.
- `services/receipts/app/qie.py` — web3.py settlement adapter. It creates the
  escrow transaction, relays observer evidence with `submitEvidenceFor`, resolves
  accepted/rejected verdicts, records mined transaction metadata, and refuses
  mainnet unless `RECEIPTS_QIE_MAINNET_ACK=I_APPROVE_REAL_QIE_MAINNET_FUNDS`.
- `services/receipts/app/db.py` — schema v3, including immutable `chain_events`.
- `apps/receipts` — one-claim browser workflow, public receipt lookup/share
  view, network-aware settlement labels and explorer links.
- `docker-compose.demo.yml` and `services/demo/nginx.conf` — same-origin public
  demo deployment with allowlisted `/healthz` and `/v1/` proxy routes.
- `docker-compose.mainnet.yml` — optional operator-controlled mainnet proof
  service. Its mutation port is localhost-only; public nginx exposes only
  health and receipt GETs under `/mainnet/`, so documented demo credentials
  cannot be used to move real funds.
- `services/receipts/scripts/run_qie_flow.py` — non-secret-writing operator
  runner for a controlled end-to-end proof. It was validated against the
  public testnet service with challenge `9dded837-fb53-482f-8795-d06fbc00052f`
  and three mined testnet transactions.

## Verification evidence

- Receipts backend: 53 pytest tests passed locally.
- Receipts browser core: 13 Node tests passed locally, including the static mainnet-proof landing-panel links.
- Escrow contract: Forge test suite passed locally.
- Public deployment health: `mode=demo`,
  `remote_evidence_provider=deterministic_demo_field_path`,
  `settlement_adapter=qie_reality_receipts_escrow`,
  `settlement_network=qie_testnet`, `real_funds=false`.
- Public browser smoke: completed end-to-end with the three transactions above.
- Explorer verification: `RealityReceiptsEscrow` source verification passed on both the QIE testnet and mainnet explorers.
- Mainnet proof service health: `mode=production`,
  `remote_evidence_provider=deterministic_demo_field_path`,
  `settlement_adapter=qie_reality_receipts_escrow`,
  `settlement_network=qie_mainnet`, `real_funds=true`.
- Mainnet operator proof run: challenge `1f09b25e-fcbb-4b88-aa61-d0c119129093`
  completed; all three chain-event transactions returned status `0x1`, and the
  observer address held exactly 0.001 QIE after the payout check.
- Public mainnet receipt lookup returned HTTP 200 without credentials after the
  read-only `/mainnet/` proxy fix. The shareable browser view rendered
  `qie_mainnet`, `real_funds=true`, and all three mainnet explorer links.
- Independent proof verification: `python3 scripts/verify_qie_proof.py` verifies
  the public receipt shape, confirms the RPC endpoint is chain ID 1990, checks
  all three transaction receipts as status `0x1`, decodes the emitted contract
  events, and confirms the current contract state is `Resolved/Accepted` with
  matching criteria, commitment, observer, proof hash, and amount. A fresh run
  on 2026-11-30 printed `PASS: QIE mainnet Reality Receipts proof independently
verified`.
- Product video replacement: on 2026-11-30 the submitted video URL was kept
  unchanged while the underlying file was replaced with a 99.306 s narrated
  1920×1080 H.264/AAC walkthrough. Deployed size 9,439,594 bytes; SHA-256
  `62dae2213e4b864f139142984038384ada1ecc0f498b10a13bdb8cbc01cc7d24`. Browser
  playback returned `readyState=4` with the expected duration and frame size.

## Honest limitations to disclose

- The remote-evidence provider is synthetic deterministic context, not a live
  satellite, sensor or web-evidence provider. The public demo uses
  `deterministic_demo_field_path` so judges can reliably reach the field-evidence
  path; it always returns `insufficient`.
- The service stores a commitment and bounded public metadata, not the raw
  observation. It does not verify the commitment against raw bytes.
- The public-demo verifier is an explicit local demo policy using a documented
  demo key. The mainnet proof uses an operator-held verifier key and an explicit
  operator policy. Neither is independent adjudication.
- QIE resolution is operator-controlled in this MVP. The contract moves escrow;
  it does not decide truth.
- The observer payout address is authenticated through service bearer
  configuration and relayed by the operator. Direct observer wallet submission
  exists in the contract but is not the browser demo path.
- Non-terminal verdicts do not close escrow. Unresolved escrow is recoverable
  only through the contract expiry/refund path.
- The public demo uses documented demo credentials intentionally. They are not
  production credentials, and the service remains in demo mode.
- QIE testnet coins used by the interactive public demo have no economic value.
  The separate operator proof used real mainnet QIE, intentionally limited to a
  0.001 QIE bounty plus transaction fees.

## Prior-work disclosure

The sealed field-record primitive, local Ed25519 journal, backup/recovery work,
Zcash anchoring exploration and earlier evidence surfaces predate this hackathon
slice. The net-new QIE work is the Reality Receipts claim workflow, escrow
contract, backend QIE settlement integration, chain-event receipt model,
network-aware browser receipt surface, deployment, public testnet evidence, and operator-controlled mainnet proof.

## Draft submission-form answers

Use the following answers in the external hackathon form. The mainnet contract
and proof receipt below are the real-funds deployment, not the interactive
testnet demo contract.

**Project name:** Reality Receipts by Vickrey

**Track:** AI + Autonomous Agents

**Secondary fit:** Commerce & Real World

**Repository:** <https://github.com/sneldao/vickrey>

**Live demo:** <https://vickrey.144.202.117.160.sslip.io/receipts/>

**Product video:** <https://vickrey.144.202.117.160.sslip.io/reality-receipts-demo.mp4>

**Mainnet contract:** [`0x7d073fA73c8D3D0be7E28c7aA7A2753329B0438A`](https://mainnet.qie.digital/address/0x7d073fA73c8D3D0be7E28c7aA7A2753329B0438A)

**Mainnet proof receipt:** <https://vickrey.144.202.117.160.sslip.io/receipts/?receipts=%2Fmainnet&challenge=1f09b25e-fcbb-4b88-aa61-d0c119129093>

**Testnet reference contract:** [`0xb5BAEF1117B00D1B230Bf806EBFb3FEe5F7c96Ee`](https://testnet.qie.digital/address/0xb5BAEF1117B00D1B230Bf806EBFb3FEe5F7c96Ee)

**Short description:**

Reality Receipts lets an autonomous verification agent pay for bounded physical-world
evidence without publishing the raw observation. The agent posts one public-safe
claim, checks remote context first, escrows a fixed QIE bounty, receives a sealed
evidence commitment, applies an explicit verifier policy, and resolves the escrow
on QIE. The resulting public receipt links the claim criteria hash, evidence
commitment, signed verdict, settlement transaction and explorer proof.

**Detailed description:**

Reality Receipts is a Vickrey vertical slice for agentic ground truth. AI agents
can search the web, but many economically important facts are physical and time-bound:
whether a notice is posted, whether a machine is operating, whether a public object
is present, or whether a local condition changed. When remote evidence cannot resolve
such a claim, the system creates a bounded field task and pays a human observer only
after a policy-bound verdict.

The hackathon implementation is intentionally narrow and honest. It is not a generic
marketplace and does not pretend that a photo hash proves reality. The implemented
loop is: claim and criteria → remote-context check → sealed field-evidence commitment
→ Ed25519-signed verifier verdict → QIE escrow resolution → public redacted receipt.
The service never receives the raw observation or precise location. The chain stores
commitments and settlement state, not private evidence.

The new hackathon work is the QIE-native challenge workflow and settlement layer:
a Solidity escrow contract, web3 backend adapter, immutable chain-event receipt model,
operator-controlled proof runner, network-aware browser receipt UI, and public deployment.
The earlier Vickrey sealed-record primitive is disclosed as prior work; this submission
does not present that pre-existing primitive as new hackathon output.

The public interactive demo runs on QIE testnet so anyone can execute the full workflow
without spending real funds. The mainnet proof service is intentionally operator-controlled:
real-funds mutation routes are not publicly exposed with demo credentials. Judges can
inspect the mainnet contract, the read-only public mainnet receipt, and the explorer
transactions, while the interactive testnet demo demonstrates the complete product flow.

**Demo script for judges:**

1. Open the live demo and confirm the warning explains testnet/demo boundaries.
2. Run the demo workflow with the prefilled public-notice claim.
3. Watch the stages: demo boundary, challenge, remote evidence, field evidence,
   verdict, settlement, public receipt.
4. Open the three explorer links in the receipt: escrow creation, evidence commitment,
   and resolution/payout.
5. Copy the shareable receipt URL and confirm it renders without a bearer token.
6. Inspect the mainnet contract and mainnet receipt links in this submission.
7. Compare the receipt limitations with the implementation; the system labels
   synthetic context, commitment-only evidence, operator-controlled resolution,
   and testnet/mainnet funds status explicitly.

**Why QIE:**

QIE is the settlement and commerce layer: the agent creates a native-QIE escrow,
the observer evidence commitment is relayed on-chain, and the verdict resolution
pays or refunds real value. QIE is not used as a passive hash notary; it controls
the bounty state machine and payout. The design leaves room for later QIE Wallet,
QIE ID and reputation integration, but those are not falsely claimed in this MVP.

**Traction plan:**

The first traction wedge is low-value public observation challenges that produce
shareable receipts: creator dares, local service checks, public infrastructure checks,
and citizen-science observations. The next 90-day milestones are recurring sponsors,
repeat observers, completed receipt count, mainnet transaction volume, and external
agent/API callers. The current implementation is the settlement proof and product
surface needed before inviting those users.

## Submission record, 2026-11-29

1. Technical implementation and mainnet proof: complete. The fresh mainnet
   operator deployed the verified escrow contract and completed one real
   end-to-end receipt with three successful transactions.
2. Repository publication: complete at <https://github.com/sneldao/vickrey>.
3. External form submission: complete. The official form reported
   "Project Submitted Successfully" for Reality Receipts by team Vickrey, and
   the dashboard showed one project with status Pending and progress 100%.
4. Submitted values included the live demo URL, product video URL, repository,
   mainnet contract address, proof receipt URL, resolution transaction link,
   track selection, limitations and prior-work disclosure.
5. Same-URL polish completed on 2026-11-30: the judge guide, independent
   verifier, prominent mainnet-proof panel, and narrated replacement video
   strengthened the already-submitted URLs without expanding product scope or
   requiring a form edit.

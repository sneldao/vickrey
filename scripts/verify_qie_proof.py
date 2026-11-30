#!/usr/bin/env python3
"""Independently verify the public QIE mainnet Reality Receipts proof.

Uses only the Python standard library. It checks the public redacted receipt and
then confirms the referenced transactions, event logs, and final contract state
through the public QIE mainnet JSON-RPC endpoint.
"""

from __future__ import annotations

import argparse
import json
import sys
import urllib.request
from typing import Any

RECEIPT_BASE = "https://vickrey.144.202.117.160.sslip.io/mainnet/v1/receipts/"
DEFAULT_RECEIPT_URLS = (
    RECEIPT_BASE + "1f09b25e-fcbb-4b88-aa61-d0c119129093",
    RECEIPT_BASE + "5d5d7847-93e5-458c-af6a-02f48004b41b",
    RECEIPT_BASE + "0cb0a9a7-f744-4685-be25-de724a83571d",
)
DEFAULT_RPC_URL = "https://rpc1mainnet.qie.digital/"
EXPECTED_CHAIN_ID = 1990
EXPECTED_CONTRACT = "0x7d073fA73c8D3D0be7E28c7aA7A2753329B0438A"
EXPECTED_OBSERVER = "0x4E1Ea6C972029373671a4C7f0A5a076363Fd8eE3"
EXPECTED_SPONSOR = "0xb96232679f3688F7e3450Ac34f3e2C456F50B3DA"
EXPECTED_AMOUNT_WEI = 1_000_000_000_000_000

EVENT_TOPICS = {
    "challenge_created": "0x33e81f41b753199bb8626af3cd372aca02a82c4559dd6af834fda4829f34ca99",
    "evidence_submitted": "0x5b85e772542d5b997a6c88ec6778d25dbaa67595a561f7e1cbfadabbf2b6036a",
    "challenge_resolved": "0xf86324c55b61c4fea23e9ebf912036eeee323a74630398fbadc4959465a22a82",
}
GET_CHALLENGE_SELECTOR = "0x458d2bf1"


class VerificationError(Exception):
    pass


def fetch_json(url: str) -> dict[str, Any]:
    request = urllib.request.Request(url, headers={"accept": "application/json"})
    with urllib.request.urlopen(request, timeout=30) as response:
        return json.load(response)


def rpc_call(rpc_url: str, method: str, params: list[Any]) -> Any:
    payload = json.dumps(
        {"jsonrpc": "2.0", "id": 1, "method": method, "params": params}
    ).encode()
    request = urllib.request.Request(
        rpc_url,
        data=payload,
        headers={"content-type": "application/json", "accept": "application/json"},
    )
    with urllib.request.urlopen(request, timeout=30) as response:
        body = json.load(response)
    if "error" in body:
        raise VerificationError(f"{method} returned RPC error: {body['error']}")
    return body.get("result")


def require(condition: bool, message: str) -> None:
    if not condition:
        raise VerificationError(message)


def same_address(left: str | None, right: str) -> bool:
    return (left or "").lower() == right.lower()


def quantity_hex(value: int) -> str:
    return hex(value)


def bytes32_hex(hex_value: str) -> str:
    return "0x" + hex_value.removeprefix("0x").lower().rjust(64, "0")


def uuid_bytes32(uuid_value: str) -> str:
    # The settlement adapter left-pads the 16-byte UUID into the contract's
    # bytes32 external identifier.
    return "0x" + ("0" * 32) + uuid_value.replace("-", "").lower()


def address_word(address: str) -> str:
    return "0x" + address.lower().removeprefix("0x").rjust(64, "0")


def words(data: str) -> list[str]:
    raw = data.removeprefix("0x")
    require(
        len(raw) % 64 == 0, f"log/call data length is not 32-byte aligned: {len(raw)}"
    )
    return ["0x" + raw[index : index + 64] for index in range(0, len(raw), 64)]


def uint_word(word: str) -> int:
    return int(word, 16)


def find_event_log(
    receipt: dict[str, Any], event_type: str, contract: str
) -> dict[str, Any]:
    topic = EVENT_TOPICS[event_type]
    for log in receipt.get("logs", []):
        if (
            same_address(log.get("address"), contract)
            and (log.get("topics") or [None])[0] == topic
        ):
            return log
    raise VerificationError(
        f"missing {event_type} event log in {receipt.get('transactionHash')}"
    )


def verify_receipt_shape(receipt: dict[str, Any]) -> dict[str, dict[str, Any]]:
    challenge = receipt.get("challenge") or {}
    settlement = receipt.get("settlement") or {}
    field_evidence = receipt.get("field_evidence") or {}
    chain_events = receipt.get("chain_events") or []

    require(
        receipt.get("schema") == "reality-receipts.public-receipt.v1",
        "unexpected public receipt schema",
    )
    require(receipt.get("status") == "complete", "public receipt is not complete")
    require(challenge.get("id"), "missing challenge id")
    require(
        settlement.get("network") == "qie_mainnet",
        "settlement network is not qie_mainnet",
    )
    require(
        settlement.get("real_funds") is True, "settlement is not marked real_funds=true"
    )
    operation = settlement.get("operation")
    verdict_value = (receipt.get("verdict") or {}).get("verdict")
    require(
        operation in {"payout", "refund"},
        f"settlement operation is not payout or refund: {operation}",
    )
    require(
        (operation == "payout") == (verdict_value == "accepted"),
        "settlement direction is inconsistent with the verdict",
    )
    expected_recipient = (
        EXPECTED_OBSERVER if operation == "payout" else EXPECTED_SPONSOR
    )
    require(settlement.get("status") == "settled", "settlement status is not settled")
    require(
        int(settlement.get("amount", 0)) == EXPECTED_AMOUNT_WEI,
        "settlement amount is not 0.001 QIE",
    )
    require(
        same_address(settlement.get("recipient"), expected_recipient),
        "settlement recipient mismatch",
    )
    require(
        same_address(field_evidence.get("observer"), EXPECTED_OBSERVER),
        "field-evidence observer mismatch",
    )
    require(
        same_address(challenge.get("sponsor"), EXPECTED_SPONSOR),
        "challenge sponsor mismatch",
    )
    require(len(chain_events) == 3, "expected exactly three chain events")

    by_type = {event.get("event_type"): event for event in chain_events}
    require(
        set(by_type) == set(EVENT_TOPICS),
        "chain event types do not match the expected proof lifecycle",
    )
    for event_type, event in by_type.items():
        require(
            event.get("chain_id") == EXPECTED_CHAIN_ID,
            f"{event_type} chain_id mismatch",
        )
        require(
            same_address(event.get("contract_address"), EXPECTED_CONTRACT),
            f"{event_type} contract mismatch",
        )
        require(event.get("network") == "qie_mainnet", f"{event_type} network mismatch")
        require(
            isinstance(event.get("tx_hash"), str) and event["tx_hash"].startswith("0x"),
            f"{event_type} missing tx hash",
        )
    return by_type


def verify_created(
    tx_receipt: dict[str, Any], event: dict[str, Any], receipt: dict[str, Any]
) -> None:
    log = find_event_log(tx_receipt, "challenge_created", EXPECTED_CONTRACT)
    challenge_id = receipt["challenge"]["id"]
    criteria_hash = receipt["criteria_hash"]
    topics = log.get("topics") or []
    data_words = words(log.get("data", ""))
    require(len(topics) == 3, "ChallengeCreated topic count mismatch")
    require(len(data_words) == 3, "ChallengeCreated data word count mismatch")
    require(
        topics[1] == uuid_bytes32(challenge_id),
        "ChallengeCreated challenge id mismatch",
    )
    require(
        topics[2] == address_word(EXPECTED_SPONSOR), "ChallengeCreated sponsor mismatch"
    )
    require(
        uint_word(data_words[0]) == EXPECTED_AMOUNT_WEI,
        "ChallengeCreated escrow amount mismatch",
    )
    require(
        bytes32_hex(data_words[1]) == bytes32_hex(criteria_hash),
        "ChallengeCreated criteria hash mismatch",
    )
    require(
        uint_word(data_words[2]) == int(event["event_data"]["expires_at_epoch"]),
        "ChallengeCreated expiry mismatch",
    )


def verify_evidence(tx_receipt: dict[str, Any], receipt: dict[str, Any]) -> None:
    log = find_event_log(tx_receipt, "evidence_submitted", EXPECTED_CONTRACT)
    challenge_id = receipt["challenge"]["id"]
    submission_id = receipt["field_evidence"]["submission_id"]
    observer = receipt["field_evidence"]["observer"]
    commitment = receipt["field_evidence"]["commitment"]
    topics = log.get("topics") or []
    data_words = words(log.get("data", ""))
    require(len(topics) == 4, "EvidenceSubmitted topic count mismatch")
    require(len(data_words) == 1, "EvidenceSubmitted data word count mismatch")
    require(
        topics[1] == uuid_bytes32(challenge_id),
        "EvidenceSubmitted challenge id mismatch",
    )
    require(
        topics[2] == uuid_bytes32(submission_id),
        "EvidenceSubmitted submission id mismatch",
    )
    require(topics[3] == address_word(observer), "EvidenceSubmitted observer mismatch")
    require(
        bytes32_hex(data_words[0]) == bytes32_hex(commitment),
        "EvidenceSubmitted commitment mismatch",
    )


def verify_resolution(
    tx_receipt: dict[str, Any], event: dict[str, Any], receipt: dict[str, Any]
) -> None:
    log = find_event_log(tx_receipt, "challenge_resolved", EXPECTED_CONTRACT)
    challenge_id = receipt["challenge"]["id"]
    submission_id = receipt["field_evidence"]["submission_id"]
    topics = log.get("topics") or []
    data_words = words(log.get("data", ""))
    require(len(topics) == 3, "ChallengeResolved topic count mismatch")
    require(len(data_words) == 4, "ChallengeResolved data word count mismatch")
    require(
        topics[1] == uuid_bytes32(challenge_id),
        "ChallengeResolved challenge id mismatch",
    )
    require(
        topics[2] == uuid_bytes32(submission_id),
        "ChallengeResolved submission id mismatch",
    )
    verdict_value = receipt["verdict"]["verdict"]
    expected_resolution = {"accepted": 1, "rejected": 2}.get(verdict_value)
    require(
        expected_resolution is not None,
        f"unsupported verdict for escrow resolution: {verdict_value}",
    )
    expected_paid_to = (
        EXPECTED_OBSERVER if verdict_value == "accepted" else EXPECTED_SPONSOR
    )
    require(
        uint_word(data_words[0]) == expected_resolution,
        "ChallengeResolved resolution does not match the verdict",
    )
    require(
        bytes32_hex(data_words[1]) == bytes32_hex(event["event_data"]["proof_hash"]),
        "ChallengeResolved proof hash mismatch",
    )
    require(
        data_words[2] == address_word(expected_paid_to),
        "ChallengeResolved settlement recipient mismatch",
    )
    require(
        uint_word(data_words[3]) == EXPECTED_AMOUNT_WEI,
        "ChallengeResolved payout amount mismatch",
    )


def verify_contract_state(
    rpc_url: str, receipt: dict[str, Any], resolution_event: dict[str, Any]
) -> None:
    challenge_id = receipt["challenge"]["id"]
    call_data = GET_CHALLENGE_SELECTOR + uuid_bytes32(challenge_id).removeprefix("0x")
    result = rpc_call(
        rpc_url,
        "eth_call",
        [{"to": EXPECTED_CONTRACT, "data": call_data}, "latest"],
    )
    state_words = words(result)
    require(
        len(state_words) == 11,
        f"getChallenge returned {len(state_words)} words, expected 11",
    )
    require(
        state_words[0] == address_word(EXPECTED_SPONSOR), "contract sponsor mismatch"
    )
    require(
        uint_word(state_words[1]) == EXPECTED_AMOUNT_WEI,
        "contract escrow amount mismatch",
    )
    require(
        bytes32_hex(state_words[2]) == bytes32_hex(receipt["criteria_hash"]),
        "contract criteria hash mismatch",
    )
    require(uint_word(state_words[4]) == 1, "contract challenge state is not Resolved")
    require(
        bytes32_hex(state_words[5])
        == bytes32_hex(uuid_bytes32(receipt["field_evidence"]["submission_id"])),
        "contract submission id mismatch",
    )
    require(
        bytes32_hex(state_words[6])
        == bytes32_hex(receipt["field_evidence"]["commitment"]),
        "contract commitment mismatch",
    )
    require(
        state_words[7] == address_word(EXPECTED_OBSERVER), "contract observer mismatch"
    )
    verdict_value = receipt["verdict"]["verdict"]
    expected_resolution = {"accepted": 1, "rejected": 2}[verdict_value]
    require(
        uint_word(state_words[8]) == expected_resolution,
        "contract resolution does not match the verdict",
    )
    require(
        bytes32_hex(state_words[9])
        == bytes32_hex(resolution_event["event_data"]["proof_hash"]),
        "contract proof hash mismatch",
    )
    require(uint_word(state_words[10]) > 0, "contract resolvedAt is zero")


def verify(receipt_url: str, rpc_url: str) -> list[str]:
    messages: list[str] = []
    receipt = fetch_json(receipt_url)
    events = verify_receipt_shape(receipt)
    messages.append(
        "public receipt shape, funding labels, actors, amount, and chain-event set verified"
    )

    connected_chain = int(rpc_call(rpc_url, "eth_chainId", []), 16)
    require(
        connected_chain == EXPECTED_CHAIN_ID,
        f"RPC chain id {connected_chain}, expected {EXPECTED_CHAIN_ID}",
    )
    messages.append("public RPC endpoint is QIE mainnet chain ID 1990")

    for event_type in ("challenge_created", "evidence_submitted", "challenge_resolved"):
        event = events[event_type]
        tx_hash = event["tx_hash"]
        tx_receipt = rpc_call(rpc_url, "eth_getTransactionReceipt", [tx_hash])
        require(tx_receipt is not None, f"{event_type} transaction receipt missing")
        require(
            tx_receipt.get("status") == "0x1",
            f"{event_type} transaction status is not success",
        )
        require(
            same_address(tx_receipt.get("to"), EXPECTED_CONTRACT),
            f"{event_type} transaction recipient is not the escrow contract",
        )
        require(
            int(tx_receipt.get("blockNumber", "0x0"), 16) == int(event["block_number"]),
            f"{event_type} block number mismatch",
        )
        if event_type == "challenge_created":
            verify_created(tx_receipt, event, receipt)
        elif event_type == "evidence_submitted":
            verify_evidence(tx_receipt, receipt)
        else:
            verify_resolution(tx_receipt, event, receipt)
        messages.append(
            f"{event_type} transaction {tx_hash} succeeded and its event log matches the receipt"
        )

    verify_contract_state(rpc_url, receipt, events["challenge_resolved"])
    verdict_label = receipt["verdict"]["verdict"].capitalize()
    messages.append(
        f"current escrow contract state is Resolved/{verdict_label} with matching criteria, commitment, observer, proof hash, and amount"
    )
    return messages


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--receipt-url",
        action="append",
        dest="receipt_urls",
        help="public receipt URL to verify; repeatable (defaults to both mainnet proofs)",
    )
    parser.add_argument("--rpc-url", default=DEFAULT_RPC_URL)
    args = parser.parse_args()
    receipt_urls = args.receipt_urls or list(DEFAULT_RECEIPT_URLS)
    verified = 0
    try:
        for receipt_url in receipt_urls:
            messages = verify(receipt_url, args.rpc_url)
            verified += 1
            print(f"proof {verified}: {receipt_url}")
            for index, message in enumerate(messages, 1):
                print(f"  {index}. {message}")
    except (OSError, KeyError, TypeError, ValueError, VerificationError) as error:
        print(f"proof verification failed: {error}", file=sys.stderr)
        return 1
    print(
        f"PASS: QIE mainnet Reality Receipts proofs independently verified ({verified}/{len(receipt_urls)})"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

# Auction House — the Vickrey realm

> **Front door:** the live realm is
> <https://onyx.testnets.gno.land/r/g1jntjtn86cve7uxwjaq0zx09ly3m5yzswgs62vq/auctionhouse3>
> (`auctionhouse3/`, the hardened release: audit-pattern fixes, live-now
> board, receipts, take-part guide). Realms are immutable at their path, so
> `auctionhouse/` and `auctionhouse2/` are earlier deployments kept as
> history.

A sealed-bid, second-price auction on [Gno.land](https://gno.land) — the
procurement variant of the mechanism this project is named after. Written in
Gno (interpreted Go), deployed as a realm.

**What it does:** a sponsor escrows a payout ceiling and describes a task.
Bidders seal prices by publishing only `sha256("<amount>|<salt>")` — the same
commit-in-secret primitive as the field observation seal. After the commit
window, bids crack open together in a reveal window. At settlement, the lowest
revealed bid wins and is paid the **second-lowest** bid, so bidding your honest
cost is the dominant strategy. Silent seals forfeit their bonds; valid bidders
get theirs back; the sponsor receives the leftover escrow. Anyone may settle.

**Honest limits:** this realm does not talk to QIE settlement or any off-chain
system. Testnet GNOT has no value. The price-discovery bridge to Reality
Receipts ([../docs/REALITY_RECEIPTS.md](../docs/REALITY_RECEIPTS.md)) is the
stated direction, not a claim.

## Layout

| Path                                   | What it is                                                                      |
| -------------------------------------- | ------------------------------------------------------------------------------- |
| `auctionhouse3/auctionhouse3.gno`      | **Current realm** (hardened: audit-pattern fixes) + `SECURITY.md` threat table  |
| `auctionhouse2/auctionhouse2.gno`      | Render v2 deployment (history)                                                  |
| `auctionhouse/auctionhouse.gno`        | First deployment (history: three settled auctions)                              |
| `auctionhouse3/auctionhouse3_test.gno` | 13 tests: phases, seals, second price, forfeits, tie-breaks, escrow cap, render |
| `auctionhouse3/gnomod.toml`            | Module path (matches the deployed path)                                         |
| `demo_local.sh`                        | Drives a full auction through a local `gnodev` chain                            |

## Run the tests

```bash
export PATH="$HOME/.gno/bin:$PATH"
gno lint ./auctionhouse3/...
gno test ./auctionhouse3/...
```

Requires the Gno toolchain (`gno`, `gnokey`, `gnodev`). If `gno test` reports
missing stdlibs, point `GNOROOT` at a checkout of
[gnolang/gno](https://github.com/gnolang/gno) (`export GNOROOT=/path/to/gno`).

## Run the full loop locally

```bash
# 1. keys (empty passphrase so scripts can drive them)
for k in sponsor bidderA bidderB bidderC; do
  printf 'entropy-for-%s\nY\n\n' "$(openssl rand -hex 32)" |
    gnokey add -entropy -nobackup -force -insecure-password-stdin "$k"
done

# 2. local chain with premined accounts (from this directory's auctionhouse3/)
cd auctionhouse3
gnodev local \
  -add-account sponsor=1000000000ugnot \
  -add-account bidderA=1000000000ugnot \
  -add-account bidderB=1000000000ugnot \
  -add-account bidderC=1000000000ugnot .

# 3. in another terminal, drive a full auction
../demo_local.sh
# → board:  http://localhost:8888/r/<module-path>
# → detail: http://localhost:8888/r/<module-path>:1
```

The demo seals 3 GNOT, 4 GNOT and 2 GNOT bids; bidderC wins and is paid the
second price, 3 GNOT. `gnodev` advances ~2 blocks per transaction, so the demo
uses 6/6-block windows. Failed transactions also consume blocks.

## Deploy to the testnet (Onyx, `onyx-1`)

Deployment needs a funded account: the faucet at
<https://faucet.gno.land> drips GNOT to your address (that address _becomes_
your realm namespace, `gno.land/r/<g1-address>/...`).

```bash
# 0. one-time: create a deploy key and note its g1 address
gnokey add vickrey
gnokey list

# 1. fund it at https://faucet.gno.land (Onyx faucet), then confirm
gnokey query bank/balances/<your-g1-address> \
  -remote https://rpc.onyx.testnets.gno.land:443

# 2. deploy (from auctionhouse/)
gnokey maketx addpkg \
  -remote https://rpc.onyx.testnets.gno.land:443 -chainid onyx-1 \
  -pkgpath "gno.land/r/<your-g1-address>/auctionhouse" \
  -pkgdir . -gas-fee 100000ugnot -gas-wanted 20000000 vickrey

# 3. call it (testnet enables a new package a few seconds after addpkg;
#    retry if the first call says the package is not known)
gnokey maketx call -remote https://rpc.onyx.testnets.gno.land:443 -chainid onyx-1 \
  -pkgpath "gno.land/r/<your-g1-address>/auctionhouse" \
  -func CreateAuction -args "Task description" -args 60 -args 60 -args 1000000 \
  -send 10000000ugnot -gas-fee 100000ugnot -gas-wanted 20000000 vickrey

# 4. browse
#    https://gno.land/r/<your-g1-address>/auctionhouse
#    https://gno.land/r/<your-g1-address>/auctionhouse:1
```

Testnet block time is about a second, so use larger windows there (e.g.
60/60 blocks) than the local demo's 6/6.

## Deploy to mainnet (`gnoland-1`)

**Required for Gnome Tavern judging** since the 2026-12-11 rule update: builds
must be live on Gno.land mainnet to be eligible for judging and prizes. Realms
are immutable at a path, and `auctionhouse3` does not exist on mainnet yet, so
it deploys to the same path it holds on Onyx.

Mainnet has no faucet, and transfers are unlocked, so GNOT must be transferred
in. The Gnome Tavern organisers sent a deployment grant to each testnet
deployer address (one payment per address); the second and final batch closes
2026-12-16 01:00 UTC.

```bash
export PATH="$HOME/.gno/bin:$PATH"

# 0. confirm the grant arrived and the account exists
gnokey query bank/balances/<your-g1-address> -remote https://rpc.gno.land:443
gnokey query auth/accounts/<your-g1-address> -remote https://rpc.gno.land:443

# 0b. stage a clean package: the test file is not needed on chain. Onyx
#     shipped it (check `$download`), and its effect on the deposit is not
#     separately measurable, so dropping it is the cheap way to keep the
#     unknown small.
rm -rf /tmp/ah3-mainnet && mkdir -p /tmp/ah3-mainnet
cp realm/auctionhouse3/auctionhouse3.gno realm/auctionhouse3/gnomod.toml /tmp/ah3-mainnet/

# 1. estimate gas + storage deposit, no broadcast
gnokey maketx addpkg \
  -remote https://rpc.gno.land:443 -chainid gnoland-1 \
  -pkgpath "gno.land/r/<your-g1-address>/auctionhouse3" \
  -pkgdir /tmp/ah3-mainnet -gas-fee 45000ugnot -gas-wanted 45000000 \
  -simulate only vickrey

# 2. deploy
gnokey maketx addpkg \
  -remote https://rpc.gno.land:443 -chainid gnoland-1 \
  -pkgpath "gno.land/r/<your-g1-address>/auctionhouse3" \
  -pkgdir /tmp/ah3-mainnet -max-deposit 6000000ugnot \
  -gas-fee 45000ugnot -gas-wanted 45000000 vickrey
```

**Cost (measured 2026-12-12, not estimated).** Gas floor is `1ugnot/1000gas`.
A source-only `addpkg` of this realm used **30,143,965 gas** in simulation
(suggested 31.7M with margin), so `-gas-wanted 20000000` — the earlier figure
in this runbook — would have failed with _out of gas_. Pass 45M.

The storage deposit dominates and is locked, not spent. `vm/qstorage` reports
the three deployed realms at `deposit: 3228100`, `3972300` and `4233600`
(3.23–4.23 GNOT); these include post-deploy state, so the deploy-time component
is at the low end. **Budget 4 GNOT** and let the simulate step print the exact
number for your account before broadcasting. Three quirks, all learned the hard
way on testnet:

- The stated `-gas-fee` is **charged as given**, not refunded down to the
  amount used. Set it near `gas-wanted/1000` (e.g. `-gas-fee 45000ugnot` for
  `-gas-wanted 45000000ugnot`), never generously.
- The storage flag is `-max-deposit`, not `-deposit`. It caps what the realm
  may lock per transaction; the chain default is 100 GNOT.
- **Onyx parks new packages inert.** A fresh `addpkg` returns `OK!` and then
  404s on gnoweb with `status: "inert", reason: "waiting for a package approver
to enable it"` until someone sends `MsgEnablePackage`
  (`CodeSubmissionPolicy == "inert"` in `vm` params). `auctionhouse3` is
  `status: "live"`, so it was enabled. If `gnoland-1` runs the same policy, the
  deploy is not finished when the tx lands — check
  `vm/qpkgmeta_json` for `"status":"live"` and, if it is inert, ask in
  `#gnome-tavern-hackathon` for an enable before the deadline rather than
  waiting on it.

After deploy:

1. Confirm the package is live, not inert:
   `curl -s '<rpc>/abci_query?path="vm/qpkgmeta_json"&data="<base64 path>"'`.
2. Seed one open auction with a short window so a settled receipt exists before
   judging (mainnet blocks are ~1s; 100/100-block windows settle in minutes).
3. Switch the judge-facing front end to mainnet: `apps/auction/app.js` holds the
   `RPC`, `REALM`, gnoweb base and the printed `-chainid`/`-remote`.
4. In DoraHacks → My BUIDLs → your build → Edit → Details, put the two required
   lines at the top: `Mainnet deployment link: …` and
   `Mainnet realm or package path: …`.
5. Update `docs/STATUS.md` and the front-door links.

## The API

```go
CreateAuction // CreateAuction(description, commitBlocks, revealBlocks, depositMin) with -send = payout ceiling
CommitBid     // CommitBid(auctionID, commitment) with -send = bond
RevealBid     // RevealBid(auctionID, amount, salt)
Close         // Close(auctionID) — anyone, after the reveal window
```

Read helpers for queries: `Describe(id)`, `PhaseOf(id)`, `Count()`.
gnoweb rendering: `Render("")` (board), `Render("N")` (detail).

Realm names may not imply official Gno.land connection; the project name stays
Vickrey (no "Gno" prefix), per the Gnome Tavern rules.

## Mechanism notes

- **Commit-reveal**: `sha256("<amount>|<salt>")`, canonical as
  `strconv.FormatInt(amount, 10) + "|" + salt`. Salts must be ≥ 16 chars — the
  salt carries the entropy, the bid space is enumerable.
- **Second price**: winner = lowest revealed price; ties break to the
  lexicographically smaller bidder address (deterministic). A lone bidder pays
  their own price. Payment is capped by the escrow.
- **Bonds**: one sealed bid per address, sponsor may not bid, non-revealers
  forfeit their bond to the sponsor, valid revealers are refunded at settlement.
- **No operator**: settlement is a public rule, callable by anyone; there is
  no admin key in the settlement path.

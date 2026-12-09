#!/usr/bin/env bash
# Drive one full auction through a local gnodev chain and print the gnoweb URLs.
#
# Requirements:
#   - gno, gnokey, gnodev on PATH (see docs/GNO_TAVERN.md)
#   - keys: sponsor, bidderA, bidderB, bidderC in the gnokey keybase
#     (empty passphrase; see below)
#   - gnodev started from realm/auctionhouse with the accounts premined:
#       gnodev local \
#         -add-account sponsor=1000000000ugnot \
#         -add-account bidderA=1000000000ugnot \
#         -add-account bidderB=1000000000ugnot \
#         -add-account bidderC=1000000000ugnot .
#
# Keys are created with an empty passphrase so the script can drive them:
#   for k in sponsor bidderA bidderB bidderC; do
#     printf 'entropy-for-%s\nY\n\n' "$(openssl rand -hex 32)" |
#       gnokey add -entropy -nobackup -force -insecure-password-stdin "$k"
#   done
#
# NOTE gnodev advances ~2 blocks per transaction; windows are sized for that.
# On a public testnet use smaller windows (block time there is ~1s).

set -euo pipefail

REMOTE="-remote 127.0.0.1:26657 -chainid dev"
PKG="gno.land/r/vickrey/auctionhouse"
GAS="-gas-fee 100000ugnot -gas-wanted 12000000"
WEB="http://localhost:8888/r/vickrey/auctionhouse"

# Bids are sealed as sha256("<amount>|<salt>"); amounts in ugnot.
seal() { python3 -c 'import hashlib,sys; print(hashlib.sha256((sys.argv[1]+"|"+sys.argv[2]).encode()).hexdigest())' "$1" "$2"; }

call() { # call <key> <func> [args...] [-send amount]
  local key="$1" func="$2"; shift 2
  echo "  -> $func ($key)"
  gnokey maketx call $REMOTE -insecure-password-stdin \
    -pkgpath "$PKG" -func "$func" $GAS "$@" "$key" <<< "" \
    | grep -E "Error|TX HASH" || true
}

echo "== Creating the auction: sponsor escrows 10 GNOT, windows 6/6 blocks =="
call sponsor CreateAuction \
  -args "Photo of the Dalston ivy on Graham Road" -args 6 -args 6 -args 1000000 \
  -send 10000000ugnot

echo "== Three bidders seal their prices (commitments only) =="
for pair in "bidderA:3000000:salt-salt-salt-bidderA" \
            "bidderB:4000000:salt-salt-salt-bidderB" \
            "bidderC:2000000:salt-salt-salt-bidderC"; do
  IFS=: read -r name amt salt <<< "$pair"
  call "$name" CommitBid -args 1 -args "$(seal "$amt" "$salt")" -send 1000000ugnot
done

echo "== The wax cracks: all three reveal =="
for pair in "bidderA:3000000:salt-salt-salt-bidderA" \
            "bidderB:4000000:salt-salt-salt-bidderB" \
            "bidderC:2000000:salt-salt-salt-bidderC"; do
  IFS=: read -r name amt salt <<< "$pair"
  call "$name" RevealBid -args 1 -args "$amt" -args "$salt"
done

echo "== Settlement: anyone closes; the lowest bid wins, paid the second price =="
call bidderA Close -args 1

echo
echo "== State =="
gnokey query vm/qeval -remote 127.0.0.1:26657 -data "$PKG.Describe(1)" 2>/dev/null | tail -2

echo
echo "Open in a browser:"
echo "  board:  $WEB"
echo "  detail: $WEB:1"
echo
echo "Expected settlement: bidderC wins (2 GNOT, the lowest),"
echo "is paid 3 GNOT (the second price) from the sponsor's escrow;"
echo "everyone's 1 GNOT bond comes back; the sponsor gets the remaining 7 GNOT."

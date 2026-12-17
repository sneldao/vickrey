# Gnome Tavern film — "The Auction House"

16:9 cuts, captions burned in. Plan and reasoning:
[`../../GNO_TAVERN.md`](../../GNO_TAVERN.md). Rendered mp4s are not committed —
`.gitignore` excludes `*.mp4`, same convention as the other films.

Cuts:

- **v4 (wallet workflow, 60 s, narrated, captions baked in):**
  [`auctionhouse-v4-wallet-workflow.mp4`](auctionhouse-v4-wallet-workflow.mp4)
  (local artifact; mp4s are intentionally not committed). Narration script:
  [`auctionhouse-v4-script.md`](auctionhouse-v4-script.md); caption sidecar:
  [`auctionhouse-v4-wallet-workflow.srt`](auctionhouse-v4-wallet-workflow.srt).
  This is the replacement demo cut for the wallet-native front end: connect,
  seal locally, direct Adena transaction path, sponsor flow, live receipts,
  ceremony, and gnoweb verification. It still needs review and upload before
  the public Film links can point at it.
- **v3 (vertical, social, 15 s, no voice — music/SFX only):**
  <https://www.youtube.com/shorts/IZnXSQ0vfbw> — **public** as of 2026-12-10,
  so it can be distributed as a Short rather than a link. 1080×1920, built
  frame-by-frame (`/tmp` renderer, not committed) from the same real state:
  hook → seals crack (3.5 / 2.5 / 1.5 GNOT, counting up) → the winner glows →
  `2.5 GNOT PAID` stamp for a `1.5 GNOT` bid → end card. Thumbnail:
  [`thumbnail.png`](thumbnail.png).

- **v2 (narrated, previous public cut, 26 s):** <https://youtu.be/lEfNt6TCYYE> — cut from
  the web front end ([apps/auction](../../../apps/auction/)), narration via
  macOS TTS, captions baked per beat. The "what is real" table below
  describes v1; v2 shows the same realm state through the front end.
- **v1 (59 s, screen capture):** <https://youtu.be/LL6YIwrm9B0>

## What is real, what is authored

For v4: the app, receipts, ceremony numbers, and gnoweb pages are live chain
state. The recording environment did not have the real Adena extension, so the
wallet-facing page state was captured with an Adena-compatible local harness;
no simulated transaction is shown or claimed as a chain transaction. The exact
narration and caveat are in [`auctionhouse-v4-script.md`](auctionhouse-v4-script.md).

The table below documents v1. Every frame is a screenshot of the **live Onyx testnet deployment** of
`gno.land/r/g1jntjtn86cve7uxwjaq0zx09ly3m5yzswgs62vq/auctionhouse` (heights
1732647–1733148, 2026-12-09). Nothing is mocked, and no frame is a mockup.

| Segment (time)                    | Source                                                                                                                                                        |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Title (0–7 s)                     | Authored card only.                                                                                                                                           |
| Board (7–16 s)                    | Live `/auctionhouse` board — three auctions, all `settled`, all three outcomes visible: a second-price win, a silent seal forfeit, a nobody-revealed forfeit. |
| Auction #2 — seals (16–26 s)      | Live `/auctionhouse:2` scroll. All three seals revealed (3 / 4 / 2 GNOT); seal fingerprints are the on-chain commitments.                                     |
| Auction #2 — settlement (26–34 s) | Live settlement section: winner `g1g6g47r…` paid **3 GNOT** — the second price for a 2 GNOT bid — 7 GNOT returned to the sponsor.                             |
| Auction #1 (34–43 s)              | Live `/auctionhouse:1`: one seal stayed silent, forfeited 1 GNOT to the sponsor; the winner was paid the 4 GNOT second price.                                 |
| Auction #3 (43–51 s)              | Live `/auctionhouse:3`: nobody revealed — all three bonds forfeited, escrow returned intact.                                                                  |
| End card (51–59 s)                | Authored card: realm URL, repo, plan doc.                                                                                                                     |

## Regenerating

The frames were captured from a real browser session against the live realm
(full-page screenshots per URL), then trimmed/padded and cut with ffmpeg
(slow scroll/zoom, one caption band per segment). The exact commands live in
the session log, not the repo: the film documents one specific set of settled
auctions, so a re-render against new state would show different auctions.

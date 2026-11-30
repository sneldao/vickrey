# QIE Reality Receipts film

99-second, 16:9 narrated HyperFrames film for the QIE Hackathon 3.0 submission.
It deliberately reuses the strongest structure of the earlier ECATHON film:
dark evidence-board visual language, serif/mono typography, wax/QIE seal motifs,
phrase captions, generated narration, sparse sound effects, a ducked music bed,
and real product/proof captures in framed panels.

The rendered MP4 and generated media are not committed (the repository has a
500 KB pre-commit file hook). Source files, narration, timing, and rebuild
scripts are committed.

## Story

| Time    | Beat                                                        | Visual                                                                            |
| ------- | ----------------------------------------------------------- | --------------------------------------------------------------------------------- |
| 0-12 s  | Agents can crawl the web, but physical facts are outside it | Typographic split-screen and physical-world question cards                        |
| 12-24 s | A claim becomes a bounded verification task                 | Five-node workflow: claim, remote check, field task, verifier, receipt            |
| 24-35 s | Sealed evidence is bounded without being blank              | Wax-seal motif, redactions, commitment hash, service receives/does not receive    |
| 35-47 s | QIE carries the economically important state                | Verified escrow contract and lifecycle steps                                      |
| 47-58 s | Public interactive demo                                     | Real live-demo capture with the two-direction mainnet proof panel                 |
| 58-70 s | Completed mainnet receipt                                   | Real public receipt capture plus three successful chain-event cards               |
| 70-84 s | Evidence decides the direction                              | Explorer captures, accepted/rejected settlement tags, three-proof verifier output |
| 84-99 s | Honest MVP boundaries and close                             | Limitations, then Reality Receipts / QIE closing card                             |

## Rebuild

Run from this directory:

1. `python3 gen_audio.py vo` — needs `ELEVENLABS_API_KEY`; uses the same George
   voice and continuity settings as the ECATHON film.
2. Copy or regenerate the audio bed/SFX from `../ecathon/audio/` into `audio/`.
3. Capture fresh product/proof images into `assets/img/` at 1450×735 or update
   the composition paths.
4. `python3 build.py` — writes `captions.json`, `index.html`, and `assets/mix.m4a`.
5. `npm run check`.
6. `npx hyperframes@0.9.107 snapshot --at 2,14,26,38,50,62,75,90` and inspect
   the contact sheet.
7. `npm run render`.

`index.html` and `captions.json` are generated files and intentionally ignored,
matching the ECATHON film layout.

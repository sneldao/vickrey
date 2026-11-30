"""Build narration captions and the audio mix for the QIE Reality Receipts film."""

import json
import re
import subprocess
from pathlib import Path

DUR = 99.3
VO_START = {
    "00": 0.5,
    "01": 12.0,
    "02": 24.0,
    "03": 34.8,
    "04": 46.7,
    "05": 58.0,
    "06": 70.0,
    "07": 84.2,
}
SFX = [
    ("shutter", 0.4, 0.65),
    ("pin", 12.4, 0.55),
    ("pin", 15.0, 0.5),
    ("pin", 17.6, 0.5),
    ("pin", 20.2, 0.5),
    ("seal", 24.4, 0.9),
    ("seal", 31.4, 0.8),
    ("verify", 35.2, 0.65),
    ("pin", 38.2, 0.5),
    ("pin", 40.5, 0.5),
    ("pin", 42.8, 0.5),
    ("shutter", 47.0, 0.7),
    ("verify", 58.4, 0.65),
    ("verify", 61.8, 0.55),
    ("verify", 65.2, 0.55),
    ("shutter", 70.4, 0.6),
    ("seal", 79.8, 0.8),
    ("dissolve", 84.5, 0.55),
    ("seal", 96.8, 0.9),
]


def dur(path):
    return float(
        subprocess.check_output(
            [
                "ffprobe",
                "-v",
                "error",
                "-show_entries",
                "format=duration",
                "-of",
                "csv=p=0",
                str(path),
            ],
            text=True,
        ).strip()
    )


narr = dict(json.load(open("narration.json")))
durs = {n: dur(Path("audio") / f"vo-{n}.mp3") for n in narr}
order = sorted(VO_START)
for a, b in zip(order, order[1:]):
    assert VO_START[a] + durs[a] < VO_START[b] - 0.15, (
        a,
        b,
        VO_START[a] + durs[a],
        VO_START[b],
    )

# phrase captions allocated by character share
caps = []
for n in order:
    text = narr[n]
    parts = [p.strip() for p in re.findall(r"[^.,:?;—]+[.,:?;—]?", text) if p.strip()]
    merged = []
    for p in parts:
        if merged and len(merged[-1]) < 18:
            merged[-1] += " " + p
        else:
            merged.append(p)
    total = sum(len(p) for p in merged)
    t = VO_START[n] + 0.05
    span = durs[n] - 0.25
    for p in merged:
        d = span * len(p) / total
        caps.append([round(t, 2), round(t + d, 2), p.rstrip(",")])
        t += d
Path("captions.json").write_text(json.dumps(caps, indent=1))

# render captions into a JavaScript constant for index.html
html = Path("index.src.tpl").read_text()
html = html.replace("/*@CAPS@*/ []", json.dumps(caps, ensure_ascii=False))
Path("index.html").write_text(html)

inputs = ["-i", "audio/bed.mp3"]
for n in order:
    inputs += ["-i", f"audio/vo-{n}.mp3"]
for name, _, _ in SFX:
    inputs += ["-i", f"audio/sfx-{name}.mp3"]
f = [
    f"[0:a]volume=0.20,afade=t=in:d=2,afade=t=out:st={DUR - 4}:d=4,aformat=channel_layouts=stereo[bed]"
]
labels = []
for i, n in enumerate(order):
    ms = int(VO_START[n] * 1000)
    f.append(f"[{1 + i}:a]aformat=channel_layouts=stereo,adelay={ms}|{ms}[v{i}]")
    labels.append(f"[v{i}]")
f.append("".join(labels) + f"amix=inputs={len(order)}:normalize=0,asplit=2[vo][vosc]")
f.append(f"[vosc]apad=whole_dur={DUR + 4}[vosc2]")
f.append(
    "[bed][vosc2]sidechaincompress=threshold=0.03:ratio=6:attack=80:release=600[bedd]"
)
sl = []
for j, (name, t, g) in enumerate(SFX):
    ms = int(t * 1000)
    k = 1 + len(order) + j
    f.append(f"[{k}:a]volume={g},aformat=channel_layouts=stereo,adelay={ms}|{ms}[s{j}]")
    sl.append(f"[s{j}]")
f.append(
    "[vo][bedd]"
    + "".join(sl)
    + f"amix=inputs={2 + len(SFX)}:normalize=0,atrim=0:{DUR},loudnorm=I=-16:TP=-1.5:LRA=11[out]"
)
Path("assets").mkdir(exist_ok=True)
subprocess.run(
    ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error"]
    + inputs
    + [
        "-filter_complex",
        ";".join(f),
        "-map",
        "[out]",
        "-ar",
        "48000",
        "-c:a",
        "aac",
        "-b:a",
        "192k",
        "assets/mix.m4a",
    ],
    check=True,
)
print("wrote index.html captions", len(caps), "mix", dur("assets/mix.m4a"))

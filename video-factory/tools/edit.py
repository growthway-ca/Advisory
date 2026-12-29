"""Rough-cut editor. Needs Python 3.9+, FFmpeg and faster-whisper.

  python tools/edit.py prep my-video sources/take.mp4    listen, find the cuts, write edit/my-video/plan.json
  python tools/edit.py plan my-video                     show the plan in plain words
  python tools/edit.py render my-video                   make edit/my-video/final.mp4 and check it

The source can be a video of someone talking, or a voice memo with no picture. Nothing in sources/ is changed.
All times in plan.json are seconds in the ORIGINAL recording, so they stay right when the cuts change.
"""
import argparse
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
W, H, FPS = 1080, 1920, 30
GAP = 0.45            # a silence longer than this is cut
BEFORE, AFTER = 0.08, 0.16
MAX_SECONDS = 45
IMAGES = {".jpg", ".jpeg", ".png", ".webp"}
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")


def run(cmd, cwd=None):
    try:
        r = subprocess.run([str(c) for c in cmd], cwd=cwd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    except FileNotFoundError:
        sys.exit(f"{cmd[0]} is not installed, or the app needs restarting to see it.")
    if r.returncode:
        sys.exit(f"{cmd[0]} failed:\n{r.stderr[-1800:]}")
    return r.stdout + r.stderr


def probe(path):
    if not Path(path).is_file():
        sys.exit(f"File not found: {path}")
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration:stream=codec_type,width,height,color_transfer:stream_disposition=attached_pic",
                        "-of", "json", str(path)], capture_output=True, text=True)
    if r.returncode:
        sys.exit(f"Could not read {path}: {r.stderr[-400:]}")
    d = json.loads(r.stdout)
    pic = [s for s in d["streams"] if s["codec_type"] == "video" and not s.get("disposition", {}).get("attached_pic")]
    return dict(length=float(d["format"].get("duration", 0)), video=pic[0] if pic else None,
                sound=any(s["codec_type"] == "audio" for s in d["streams"]))


def folder(name):
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]*", name):
        sys.exit("Use a short name with lowercase letters, numbers and hyphens.")
    return ROOT / "edit" / name


def norm(w):
    return re.sub(r"[^a-z0-9']", "", w.lower())


def transcribe(wav, model, gpu):
    import wave
    import numpy as np
    from faster_whisper import WhisperModel
    # Read the sound here: some versions of the audio library faster-whisper uses fail to open files.
    with wave.open(str(wav), "rb") as f:
        sound = np.frombuffer(f.readframes(f.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    m = WhisperModel(model, device="cuda" if gpu else "cpu", compute_type="float16" if gpu else "int8")
    parts, _ = m.transcribe(sound, language="en", word_timestamps=True, condition_on_previous_text=False,
                            initial_prompt="Um, so, uh, I mean, parreira.ca.")
    return [dict(w=w.word.strip(), a=round(w.start, 3), b=round(w.end, 3)) for p in parts for w in p.words if w.word.strip()]


def snap(words, wav):
    """Move the words beside each silence onto the real start and end of the sound."""
    import wave
    import numpy as np
    with wave.open(str(wav), "rb") as f:
        x = np.frombuffer(f.readframes(f.getnframes()), dtype=np.int16).astype(np.float32)
    step = 160                                    # 10 ms
    level = np.sqrt((x[:len(x) // step * step].reshape(-1, step) ** 2).mean(1) + 1)
    limit = max(np.percentile(level, 10) * 3, np.percentile(level, 95) * 0.04)
    loud = level > limit
    for i, w in enumerate(words):
        if i == 0 or w["a"] - words[i - 1]["b"] > GAP:
            t = int(w["a"] * 100)
            while t < min(int(w["b"] * 100) - 5, len(loud) - 1) and not loud[t]:
                t += 1
            w["a"] = round(max(w["a"], t / 100), 3)
        if i == len(words) - 1 or words[i + 1]["a"] - w["b"] > GAP:
            t, end = int(w["b"] * 100), min(len(loud), int(w["b"] * 100) + 35)
            while t < end and loud[t:t + 4].any():
                t += 1
            w["b"] = round(max(w["b"], t / 100), 3)
    return words


def split(words):
    """Phrases separated by a silence or a full stop."""
    out, cur = [], []
    for w in words:
        if cur and (w["a"] - cur[-1]["b"] > GAP or re.search(r"[.?!]$", cur[-1]["w"])):
            out.append(cur)
            cur = []
        cur.append(w)
    return out + ([cur] if cur else [])


def prep(args):
    src = Path(args.source).resolve()
    info = probe(src)
    if not info["sound"]:
        sys.exit("That file has no sound.")
    d = folder(args.name)
    if (d / "plan.json").exists() and not args.again:
        sys.exit(f"edit/{args.name}/plan.json already exists. Add --again to replace it.")
    (d / "work").mkdir(parents=True, exist_ok=True)
    wav = d / "work" / "sound.wav"
    run(["ffmpeg", "-y", "-v", "error", "-i", src, "-vn", "-ac", "1", "-ar", "16000", wav])
    words = transcribe(wav, args.model, args.gpu)
    if not words:
        sys.exit("No speech was found.")
    words = snap(words, wav)
    lines = []
    for p in split(words):
        lines.append(dict(use=True, a=p[0]["a"], b=p[-1]["b"], text=" ".join(w["w"] for w in p), note=""))
    for n, x in enumerate(lines, 1):
        x["n"] = n
    # Only a near-exact repeat is cut. "It wasn't the rent. It wasn't the staff." is a pattern, not a retake.
    for i, x in enumerate(lines):
        for y in lines[i + 1:]:
            if y["a"] - x["b"] > 25:
                break
            one, two = [[norm(w) for w in z["text"].split()] for z in (x, y)]
            same = 0
            while same < min(len(one), len(two)) and one[same] == two[same]:
                same += 1
            if same >= 5 or (same >= 3 and one == two):
                x.update(use=False, note=f"looks like an earlier try at line {y['n']}")
                break
            if same >= 3 and not x["note"]:
                x["note"] = f"starts like line {y['n']}: cut it only if it's an earlier try"
    try:
        source = src.relative_to(ROOT).as_posix()
    except ValueError:
        source = str(src)
    plan = dict(source=source, centre=0.5, punch_in=True, captions=True, yellow_words=[], fix_words={},
                lines=[{k: x[k] for k in ("n", "use", "a", "b", "text", "note")} for x in lines], pictures=[], titles=[], sounds=[])
    (d / "work" / "words.json").write_text(json.dumps(words, ensure_ascii=False), encoding="utf-8")
    (d / "plan.json").write_text(json.dumps(plan, indent=1, ensure_ascii=False), encoding="utf-8")
    show(args)


def load(name):
    d = folder(name)
    if not (d / "plan.json").exists():
        sys.exit(f"There is no plan for {name} yet. Run prep first.")
    return d, json.loads((d / "plan.json").read_text(encoding="utf-8")), json.loads((d / "work" / "words.json").read_text(encoding="utf-8"))


def locate(p):
    return Path(p) if Path(p).is_absolute() else ROOT / p


def cuts(plan, words, length):
    """The parts to keep, as [start, end] in the recording. Nearby parts are joined."""
    out = []
    for l in plan["lines"]:
        if not l["use"]:
            continue
        run_ = []
        inside = [w for w in words if w["a"] >= l["a"] - 0.01 and w["b"] <= l["b"] + 0.01]
        for w in inside:
            if run_ and w["a"] - run_[-1]["b"] > GAP:
                out.append([run_[0]["a"], run_[-1]["b"]])
                run_ = []
            run_.append(w)
        if run_:
            out.append([run_[0]["a"], run_[-1]["b"]])
    starts, ends = [w["a"] for w in words], [w["b"] for w in words]
    keep = []
    for a, b in out:
        # The padding never reaches into a neighbouring word, so a dropped line can't leak in.
        a2 = max([0, a - BEFORE] + [e for e in ends if e <= a + 0.001])
        b2 = min([length, b + AFTER] + [s for s in starts if s >= b - 0.001])
        if keep and a2 - keep[-1][1] < 0.12 and not any(keep[-1][1] <= s < a2 for s in starts):
            keep[-1][1] = b2
        else:
            keep.append([a2, b2])
    # Whole frames, so picture and sound can't drift apart over many cuts.
    return [[a, a + max(1, round((b - a) * FPS)) / FPS] for a, b in keep if b > a]


def clock(keep):
    def at(t):
        done = 0.0
        for a, b in keep:
            if t < a:
                return done
            if t <= b:
                return done + t - a
            done += b - a
        return done
    return at


def show(args):
    d, plan, words = load(args.name)
    keep = cuts(plan, words, probe(locate(plan["source"]))["length"])
    total = sum(b - a for a, b in keep)
    print(f"{args.name}: {total:.1f} seconds after cuts (limit {MAX_SECONDS})\n")
    for l in plan["lines"]:
        print(f"{'KEEP' if l['use'] else 'CUT '} {l['n']:>3}  {l['a']:6.1f}s  {l['text']}" + (f"   <- {l['note']}" if l["note"] else ""))
    for k in ("pictures", "titles", "sounds"):
        for o in plan[k]:
            print(f"{k[:-1].upper()}: {o}")


def stamp(t):
    c = round(t * 100)
    return f"{c // 360000}:{c // 6000 % 60:02d}:{c // 100 % 60:02d}.{c % 100:02d}"


def clean(t):
    return t.replace("\\", "/").replace("{", "(").replace("}", ")").replace("\n", "\\N")


def subtitles(plan, words, keep, at, total):
    rows, fix = [], {norm(k): v for k, v in plan["fix_words"].items()}
    yellow = {norm(w) for w in plan["yellow_words"]}
    if plan["captions"]:
        said = [w for w in words if any(a - 0.02 <= w["a"] and w["b"] <= b + 0.1 for a, b in keep)]
        groups, cur = [], []
        for w in said:
            text = fix.get(norm(w["w"]), w["w"])
            now = at(w["a"])
            if cur and (len(cur) == 3 or sum(len(x[0]) + 1 for x in cur) + len(text) > 17 or re.search(r"[.?!,]$", cur[-1][0]) or now - cur[-1][2] > 0.5):
                groups.append(cur)
                cur = []
            cur.append((text, now, at(w["b"]), norm(w["w"]) in yellow))
        groups += [cur] if cur else []
        for i, g in enumerate(groups):
            end = min(groups[i + 1][0][1] if i + 1 < len(groups) else total, g[-1][2] + 0.5)
            text = " ".join(("{\\c&H0AD6FF&}" + clean(t) + "{\\c&HF2F6F7&}") if y else clean(t) for t, _, _, y in g)
            rows.append(f"Dialogue: 1,{stamp(g[0][1])},{stamp(max(end, g[0][1] + 0.2))},Caption,,0,0,0,,{text}")
    for o in plan["titles"]:
        rows.append(f"Dialogue: 2,{stamp(at(o['a']))},{stamp(at(o['b']))},Title,,0,0,0,,{clean(o['text'])}")
    return ("[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 0\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\n"
            "Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding\n"
            "Style: Caption,Factory Sans,108,&H00F2F6F7,&H00F2F6F7,&H00111111,&H00111111,0,0,0,0,100,100,0,0,1,7,0,2,90,90,520,1\n"
            "Style: Title,Factory Serif,108,&H00111111,&H00111111,&H000AD6FF,&H000AD6FF,0,0,0,0,100,100,0,0,3,22,0,8,110,110,270,1\n\n[Events]\n"
            "Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text\n" + "\n".join(rows) + "\n")


def cover(info):
    """Fill the frame with ordinary colours. Phones often film in HDR, which looks grey if it isn't converted."""
    hdr = info["video"].get("color_transfer") in ("arib-std-b67", "smpte2084")
    return "zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=mobius:param=0.8:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p," if hdr else ""


def render(args):
    d, plan, words = load(args.name)
    src = locate(plan["source"])
    info = probe(src)
    keep = cuts(plan, words, info["length"])
    if not keep:
        sys.exit("Every line is marked as cut.")
    at, total = clock(keep), sum(b - a for a, b in keep)
    work = d / "work"
    shutil.copytree(ROOT / "fonts", work / "fonts", dirs_exist_ok=True)
    (work / "text.ass").write_text(subtitles(plan, words, keep, at, total), encoding="utf-8")

    inputs, f, covered = ["-i", src], [], []
    n = len(keep)
    if info["video"]:
        base = f"[0:v]{cover(info)}fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H}:(iw-{W})*{float(plan['centre'])}:(ih-{H})/2,setsar=1,format=yuv420p,split={n}" + "".join(f"[c{i}]" for i in range(n))
        f.append(base)
        for i, (a, b) in enumerate(keep):
            # A small zoom on every second cut hides the jump.
            zoom = f",scale={round(W * 1.08 / 2) * 2}:-2,crop={W}:{H}" if plan["punch_in"] and i % 2 else ""
            f.append(f"[c{i}]trim={a:.4f}:{b:.4f},setpts=PTS-STARTPTS{zoom},setsar=1[v{i}]")
        f.append("".join(f"[v{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=0[pic]")
    else:
        f.append(f"color=c=0xF7F6F2:s={W}x{H}:r={FPS}:d={total:.4f},format=yuv420p[pic]")
    f.append(f"[0:a:0]aresample=48000,aformat=channel_layouts=mono,asplit={n}" + "".join(f"[d{i}]" for i in range(n)))
    for i, (a, b) in enumerate(keep):
        f.append(f"[d{i}]atrim={a:.4f}:{b:.4f},asetpts=PTS-STARTPTS,afade=t=in:d=0.01,afade=t=out:st={max(0, b - a - 0.01):.4f}:d=0.01,apad=whole_dur={b - a:.4f}[a{i}]")
    f.append("".join(f"[a{i}]" for i in range(n)) + f"concat=n={n}:v=0:a=1,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[voice]")

    k, last = 1, "pic"
    for o in plan["pictures"]:
        p, a, b = locate(o["file"]), at(o["a"]), at(o["b"])
        pi = probe(p)
        if b - a < 0.1:
            sys.exit(f"{o['file']} would show for less than a tenth of a second. Check its times.")
        still = p.suffix.lower() in IMAGES
        if not still and pi["length"] - o.get("start", 0) < b - a - 0.05:
            sys.exit(f"{o['file']} is too short: it needs {b - a:.1f} seconds.")
        inputs += (["-loop", "1", "-framerate", FPS, "-t", f"{b - a:.3f}", "-i", p] if still else ["-ss", o.get("start", 0), "-t", f"{b - a:.3f}", "-i", p])
        size = (f"scale={W}:{H}:force_original_aspect_ratio=decrease,pad={W}:{H}:-1:-1:color=0xF7F6F2" if o.get("fit") == "whole"
                else f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H}")
        f.append(f"[{k}:v]{'' if still else cover(pi)}fps={FPS},{size},setsar=1,format=yuv420p,setpts=PTS-STARTPTS+{a:.4f}/TB[o{k}]")
        f.append(f"[{last}][o{k}]overlay=enable='between(t,{a:.4f},{b - 0.5 / FPS:.4f})':eof_action=pass[p{k}]")
        covered.append((a, b))
        last, k = f"p{k}", k + 1
    f.append(f"[{last}]ass=text.ass:fontsdir=fonts,format=yuv420p[vout]")
    mix = ["[voice]"]
    for o in plan["sounds"]:
        probe(locate(o["file"]))
        inputs += ["-i", locate(o["file"])]
        f.append(f"[{k}:a]aresample=48000,aformat=channel_layouts=mono,volume={float(o.get('volume', 0.35))},adelay={round(at(o['a']) * 1000)}:all=1[s{k}]")
        mix.append(f"[s{k}]")
        k += 1
    f.append("".join(mix) + f"amix=inputs={len(mix)}:duration=first:normalize=0,alimiter=limit=0.84:level=0,aresample=48000[aout]")
    run(["ffmpeg", "-y", "-v", "error", *inputs, "-filter_complex", ";".join(f), "-map", "[vout]", "-map", "[aout]", "-t", f"{total:.4f}", "-r", FPS,
         "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
         "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2", "-movflags", "+faststart", "../final.mp4"], cwd=work)
    check(d, total, covered, info)


def check(d, total, covered, info):
    out, good = d / "final.mp4", True
    p = probe(out)
    log = run(["ffmpeg", "-hide_banner", "-nostats", "-i", out, "-vf", "blackdetect=d=0.1", "-af", "ebur128=peak=true", "-f", "null", "-"])
    loud = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", log)[-1])
    script = d / "script.md"
    todo = script.read_text(encoding="utf-8").count("[VERIFY") if script.exists() else None
    bare, t = 0.0, 0.0
    for a, b in sorted(covered) + [(total, total)]:
        bare += max(0, a - t)
        t = max(t, b)
    tests = [("Size is 1080 x 1920", (p["video"]["width"], p["video"]["height"]) == (W, H), ""),
             ("Length matches the plan", abs(p["length"] - total) < 0.15, f"{p['length']:.1f}s"),
             (f"No longer than {MAX_SECONDS} seconds", p["length"] <= MAX_SECONDS + 0.1, f"{p['length']:.1f}s"),
             ("Voice is loud enough", -17 <= loud <= -12, f"{loud:.1f} LUFS"),
             ("No black frames", "black_start" not in log, ""),
             ("Every fact is checked", todo == 0, "no script.md in this folder" if todo is None else f"{todo} [VERIFY] left in script.md")]
    if not info["video"]:
        tests.append(("Every second has a picture", bare < 0.1, f"{bare:.1f}s with none"))
    for name, ok, note in tests:
        good &= ok
        print(f"{'OK  ' if ok else 'FIX '} {name}" + (f" ({note})" if note else ""))
    run(["ffmpeg", "-y", "-v", "error", "-i", out, "-vf", f"fps={min(4, 24 / max(total, 1)):.4f},scale=270:-1,tile=8x3:padding=6:color=white", "-frames:v", "1", "-update", "1", d / "work" / "look.jpg"])
    print(f"\nVideo: {out}\nLook at every frame in: {d / 'work' / 'look.jpg'}")
    if not good:
        print("This is a draft. Fix the lines marked FIX before posting.")


p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
s = p.add_subparsers(required=True)
q = s.add_parser("prep")
q.add_argument("name")
q.add_argument("source")
q.add_argument("--model", default="small.en")
q.add_argument("--gpu", action="store_true")
q.add_argument("--again", action="store_true")
q.set_defaults(go=prep)
for name, go in (("plan", show), ("render", render)):
    q = s.add_parser(name)
    q.add_argument("name")
    q.set_defaults(go=go)
args = p.parse_args()
args.go(args)

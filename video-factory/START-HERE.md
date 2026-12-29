# Start here

## Set it up once (Windows)
1. Unzip this folder somewhere easy, such as Documents.
2. Open the Claude desktop app, choose the **Code** tab, and open the `video-factory` folder.
3. Paste this:

```text
Set up this video factory on my Windows computer. Using winget, install Python 3.12 and FFmpeg if I don't have them. Then run: py -m pip install faster-whisper
Tell me before each install. When it's done, check that "ffmpeg -version" and "py tools/ideas.py next" both work.
```

If a tool isn't found afterwards, close and reopen the app. The first edit downloads the listening model once, about 500 MB. After that, listening and editing run on your computer.

## Use it
- **"Show me ideas"**: answer yes or no, and why. The why matters most.
- **"Write a script for idea 6"**: it checks the facts, then offers two openings.
- **Film it.** Hold the phone upright. Leave a pause and say the line again when you slip up.
- **"Edit my video"**: put the recording in `sources` first. You approve the cuts before it makes anything.

## Two ways to film
- **Talking to the camera:** one video file.
- **Kitchen table:** a voice memo, plus overhead clips or photos to lay over it.

## Keep safe
Back up `ideas/ideas.jsonl` and `brand.md`. They hold your answers and your rules.

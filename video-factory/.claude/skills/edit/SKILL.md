---
name: edit
description: Cut a raw recording into a finished vertical video with captions, pictures, titles and sounds. Use for "edit my video", "cut this", a new file in sources/, or notes on a draft.
---

# Edit

Works for Matt talking to the camera, and for a voice memo with overhead shots laid over it.

1. **Listen.** Run `python tools/edit.py prep <video> sources/<file>`. It writes down every word, cuts the silences and marks likely false starts. If words are wrong, run it again with `--model medium.en --again`. If he has filmed sideways, tell him: only the middle of the frame will show.
2. **Plan.** Compare the lines with `script.md`, then edit `edit/<video>/plan.json`:
   - `lines`: set `use` to false to cut a line. Keep the best try at each one. Never cut a scripted line without asking.
   - `fix_words`: caption spelling, such as `{"Barry": "Barrie"}`. It changes that word everywhere.
   - `yellow_words`: the one or two words that matter.
   - `pictures`: `{"file": "sources/shoes.mp4", "a": 3.2, "b": 6.0, "start": 1.5}`. `start` is where to begin in that clip. For a photo or document that must not be cropped, add `"fit": "whole"`.
   - `titles`: `{"text": "Guess why.", "a": 0.4, "b": 2.8}`
   - `sounds`: `{"file": "sounds/pop.mp3", "a": 3.2, "volume": 0.35}`
   - `centre`: 0 is left, 1 is right, for sideways video. `punch_in`: a small zoom that hides cuts.

   `a` and `b` are seconds in the original recording. Take them from `edit/<video>/work/words.json` so things land on the word.
3. **Stop and show him.** Run `python tools/edit.py plan <video>`, then explain the cuts, pictures and titles in plain words. Wait for his OK before rendering.
4. **Render.** Run `python tools/edit.py render <video>`. Fix anything marked FIX. Then open `edit/<video>/work/look.jpg` and look at every frame: faces not cut off, captions clear of props, the right picture on the right words. Check that no child, address or private paper is visible.
5. **Hand it over.** Give him the file, its length and anything you couldn't do. Ask him to watch it once with sound and once without.
6. **Notes.** Fix each one here. If it applies to every video, add it with the date to "Rules from Matt's notes" in `brand.md`.

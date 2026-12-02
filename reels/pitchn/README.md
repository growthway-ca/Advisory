# pitchn reels

The Growthway reel engine re-skinned for pitchn (@pitchnlocal). Same spec format, scene types and narrative formats as
`reels/growthway/README.md`; only the look differs.

```
npm run reel:pitchn -- reels/pitchn/specs/<file>.json      # reel.mp4, cover.png, preview.png, caption.txt (+ -b for titleB)
npm run carousel:pitchn -- reels/pitchn/specs/<file>.json  # 01.jpg… for a carousel
```

- **Palette** (pitchn.ca CSS): navy `#13355E`, deep navy `#0B2342`, sun `#FFD23F` (tab `#F6C02E`), white, blue `#1F6FE5`.
  The theme names keep Growthway's keys: `forest` = navy, `deep` = deep navy, `sage` = sun, `cream` = white, `rust` = blue.
- **Type:** Plus Jakarta Sans throughout (pitchn uses no serif or mono; those slots are aliased to Jakarta).
- **Mark:** the pitchn p with its yellow tear-off tab (`brand/pitchn-mark.svg` in growthway-ca/pitch). It builds itself
  in the outro: the stem drops, the bowl grows, the tab swings on.
- **Outro defaults:** "pitchn", "Help for the people who help Simcoe County", "Follow for tips that work", pitchn.ca.
  Override with `tagline` and `cta` on the outro scene.

The daily routine that writes these specs is `social/PITCHN.md`.

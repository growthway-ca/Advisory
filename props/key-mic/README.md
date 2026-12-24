# Key mic prop for the DJI Mic Mini

A 129 mm yellow key with the parreira.ca "p." on the front. The DJI Mic Mini transmitter sits in the open back.

## Print
All files are already in print position. No supports. 0.2 mm layers, 3 walls, 15% infill, PLA or PETG.

| File | Colour | Notes |
| --- | --- | --- |
| fit-test.stl | any | **Print first.** Dots mark the grip: 1 loose, 2 standard, 3 tight |
| key-body.stl | yellow | Front face down, open back up |
| logo-p.stl | black | Two pieces: the p and the dot |
| stripe.stl | black | |
| mic-ball.stl | black | Plug end down. Print slowly; use a brim if it wobbles |
| key-multicolour.3mf | yellow + black | Only for a multicolour printer. Replaces the body, logo and stripe; the logo is flush, not raised |

If the best fit is 1 or 3 dots, set SQUEEZE in build.py to 0.05 or 0.35 and run `python3 build.py`.

## Assemble
Glue the p, dot and stripe into their recesses. Push a small piece of thin open-cell foam into the ball, then push the
ball into the top; add a dot of glue at the edge if it's loose. Keep glue and foam out of the hole below the ball.

## Use
Push the mic in from the back: DJI logo towards the front of the key, sound holes up, clip facing you.
The buttons line up with the window in the side opposite the key teeth.

## Where the measurements come from
Overall size: DJI's spec page (26.55 x 26.06 x 15.96 mm). Body depth and button positions: measured off the to-scale
side view on page 6 of DJI's manual. Corner radius: an estimate. Nothing has been printed yet.

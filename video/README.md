# Video studio

Makes the 3D basketball videos for social media. It is not part of the app and nothing here is published with the site.

`bash video/setup.sh [folder]` rebuilds everything in a work folder (default `~/glt-video`, about 3 GB) and copies the tools there. Edit the copies in the work folder; bring back to `video/tools/` only what later videos should use. Frames and finished videos stay out of git.

Run from the work folder with `v/bin/python`:

| Step | Command |
|---|---|
| App screens for the phone | `node app-screens.mjs` writes `app/` |
| Player motion and cloth, a few minutes each | `v/bin/python t4.py ft` (also `ftd`, `shrug`) |
| Preview frames | `bash pre.sh A:20 B:10`, then `bash tile.sh A_020 B_010` gives `p.jpg` |
| Render shots | `bash q.sh A:.6:6 B:.6:6` (shot : scale : samples), 3 queues at once on 4 cores, skips frames already in `out/` |
| Captions | `node ov.mjs` writes `ov/` |
| Voice, then the sound mix | `v/bin/python say.py`, then `v/bin/python snd.py` writes `r.wav` |
| Final video | `v/bin/python comp.py all out.mp4` |

The example is the "Seven. Beat that." streak video: 482 frames, 24 fps, about 2 hours to render with 4 cores (30-70 seconds a frame, face close-ups are the slowest).

- `char.py` body, skin, hair. `cloth.py` jersey and shorts. `t4.py` motion clips; more clips are listed in `CL`, only `ft`, `ftd` and `shrug` were tuned for this character.
- `scene.py` court, light, ball, phone, camera. `shots.py` what happens in each shot.
- After changing `char.py` or `cloth.py`, run `t4.py` again for every clip. `ft` also saves the player for the renders.
- A new video needs new frames: empty `out/` first.
- Shot lengths appear in `shots.py`, `comp.py` (`SH`, `LY`) and `snd.py` (`T`). Change all three together.

Sources: body and textures from MakeHuman / MPFB (CC0), motion from the CMU Motion Capture Database, voice Kokoro (Apache 2.0), font Barlow Condensed (OFL).

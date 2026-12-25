---
name: daily-video
description: Daily social media ideas for GLT, and making the video Rafael picks so it is ready by 18:00 Israel time. Use for the daily ideas message or when Rafael picks an idea.
---

# Daily video

Audience: basketball players worldwide. Videos are in English, 1080x1920, 10-25 seconds. Talk to Rafael in Hebrew.

## Morning: ideas

Send 3 ideas that differ from each other and from the ones already in this conversation. For each: a name, the first line on screen (the hook), what happens in 2-3 short sentences, the length, and how long it takes to make. Mix the kinds:
- **quick** (app screens, captions, voice): about an hour
- **3D from existing scenes** (new script, shots or ending): 2-3 hours
- **3D with new motion or a new place**: 4 hours or more, offer it only for the next day

Say which one you would pick and why, in one line. End by asking for a number, and say until when: a 3D pick by 13:00, a quick one by 16:00. A later pick is for the next day at 18:00. If nobody picks, make nothing.

## After a pick: make it

1. `bash video/setup.sh` (skips what is already there), then read `video/README.md`.
2. Start at once. Check the clock (`TZ=Asia/Jerusalem date`) and choose shots that fit before 18:00; time one frame of each shot before the full render. If it will not fit, say so right away and offer a shorter version.
3. Preview each shot and look at it before the full render. Fix what looks fake: hands, feet on the floor, ball path, cloth, cut-off text.
4. Check the result: size, length, every frame there, loudness about -14 LUFS, a contact sheet, no overlapping voices, captions inside the frame.
5. Send the file with SendUserFile, plus the post text with 5 hashtags. If it is late, say so at 18:00 with the new time.

## Rules

- Show only what the app really does, with real screenshots from the app. No made-up reviews, numbers of users or results.
- Adult characters only. No real players, team logos or copyrighted music.
- Rafael uploads. Never ask for a password. Remind them to turn on the AI-generated content label.
- Say that you cannot hear the sound, so Rafael should listen once before posting.

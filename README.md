# 💗 Happy Birthday Anisha

A little interactive love letter for Anisha — made by Sujal.

## How to open

Just open `index.html` in a browser. For the best experience (and to avoid
browser file restrictions), serve the folder:

```bash
cd "Happy Birthday Anisha"
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

> 🎧 Headphones recommended — all sounds are generated live with the Web Audio API.

## The journey

1. **Intro** — a heartbeat and a surprise waiting to be opened.
2. **Cupid's Arrow** — pull the bowstring back and release. The arrow leaves
   the instant you let go and pierces straight through the heart without a
   pause: the golden head exits the upper-right while the fletching stays
   visible at the lower-left, just like 💘. Every pull, release and hit has
   real-time synthesized sound.
3. **Balloons** — a big, centred *Happy Birthday Anisha*. The balloons never
   stop: they float up from below, across the screen and out the top, one after
   another (up to eight on screen at a time). Pop ten of them while a music-box
   version of *Happy Birthday* plays. The song keeps playing through the letter
   and finale, and your letter opens.
4. **The Letter** — an easy-to-read love letter that opens into a scrollable
   page: reasons I love you, a whispered quote, a wish with rising lanterns,
   a shaking gift box, and a finale with a tiny secret.
5. **The Gift** — the present rattles away until Anisha taps it. The lid lifts,
   the big base slides down, and the movie screen opens between them in a burst
   of confetti. The page glides the opened movie into the middle of the screen
   automatically. The screen stays pure black until it is tapped; then a quiet
   custom player takes over with play/pause, seek, a separate video-sound
   toggle and a three-dot menu that offers **Download video**. If a browser
   blocks unmuted playback on the first tap, the picture still starts (muted)
   and the speaker button brings the sound back. Portrait, square and landscape
   videos are framed automatically. While the movie plays, all of the site's
   music and effects go completely silent so only the video is heard — pause it
   or let it finish and the birthday song comes right back. The lid and base
   both stay in the page the whole time.
6. **Finale** — one last "I love you", and five little heart taps reveal a
   hidden line.

Everything visual and musical is generated in real time: **no image files, no
audio files, no frameworks, no installs** — just HTML, CSS, vanilla JS and the
Web Audio API. The only media asset is the birthday video.

## Files

- `index.html` — all the content and SVG artwork
- `css/style.css` — the pink dreamy design, animations and responsive layout
- `js/audio.js` — procedural SFX + the birthday melody (Web Audio API)
- `js/particles.js` — canvas hearts, confetti, sparkles and balloon shards
- `js/app.js` — the whole interaction: scenes, bow physics, balloons, wish, gift
- `assets/gift.mp4` — the birthday video that waits on the black screen in
  the gift (a `gift.webm` also works as a fallback). If the video is ever
  missing, the opened gift shows a sweet "still on its way" note instead of
  breaking.

## Make it yours

- Gift video: replace `assets/gift.mp4` with another video (or use
  `gift.webm`). It is found automatically at load, waits on the black screen,
  and starts when tapped. The download menu saves whichever source is active.
  For an instant start, save the MP4 with **faststart** (the `moov` atom at the
  front); the included movie is already optimized. Serving with a server that
  supports HTTP Range also keeps seeking smooth.
- Letter text: edit the paragraphs inside `.letter-body` in `index.html`.
- Names / date: search for `Anisha`, `Sujal` and `11 · 12 · 2026`.
- Balloon colors: `PALETTES` in `js/app.js`.
- Music / SFX volume: the gain values at the top of `js/audio.js`.

Made with 💗 by Sujal, only for Anisha.

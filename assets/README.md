# The birthday video 🎬

The gift video lives here as `gift.mp4` (a browser-friendly `gift.webm` is also
supported). The site looks for `gift.mp4` first, then `gift.webm`. When the
gift is opened, the lid lifts, the base slides down, the page brings the movie
into the middle of the screen, and the video waits on a pure-black screen
between them — nothing plays until that screen is tapped.

The custom player below the movie has play/pause, seek, a separate video-sound
toggle, and a three-dot menu with **Download video**. While the movie plays,
every site sound (the birthday song and all effects) is muted so only the
video's own audio is heard; pause it or let it end and the song returns.
Portrait, square and landscape videos are automatically framed.

If no video is here yet, the opened gift shows a gentle "still on its way"
note instead — nothing breaks, and the surprise is still complete.

> Tip: keep the file reasonably compressed (720p is plenty for a phone) and
> save it with **faststart** (`moov` atom at the front) so it starts instantly,
> even on a slow connection. The included `gift.mp4` is already faststart-
> optimized; serve it with HTTP Range support for smooth seeking.

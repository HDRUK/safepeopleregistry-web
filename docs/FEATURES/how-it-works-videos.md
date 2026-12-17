# How it works videos

The "How it works" page (`/how-it-works`) shows the top three videos of the Safe People Registry YouTube playlist, each in its own player. Changing the playlist on YouTube updates the page without a release.

## Changing the videos

Put the three videos to show at the top of the playlist, in the order they should appear. They must be **public**: videos missing from YouTube's playlist feed are skipped, and the next one is used instead.

The page refreshes the list at most once an hour, so allow about an hour for a change to appear. YouTube may also take time to update its feed.

## How it works

- [`getPlaylistVideos`](../../src/utils/youtube.ts) reads YouTube's public playlist feed on the server. It needs no API key, and sends no visitor data.
- [`ProductVideo`](../../src/app/%5Blocale%5D/%28logged-out%29/how-it-works/components/ProductVideo/ProductVideo.tsx) renders one player per video. The playlist ID and the number of videos are constants in this file.
- Each player uses the video's YouTube title as its accessible name, so give videos distinct, descriptive titles.

If the feed fails, takes longer than five seconds or has no usable videos, the page shows a single player for the whole playlist instead. If the playlist has fewer than three usable videos, it shows those.

The server needs outbound access to `www.youtube.com`. Without it, the page always shows the single playlist player.

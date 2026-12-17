const PLAYLIST_FEED_URL = "https://www.youtube.com/feeds/videos.xml";
const REVALIDATE_SECONDS = 60 * 60;
const TIMEOUT_MS = 5000;

const VIDEO_PATTERN =
  /<entry>[\s\S]*?<yt:videoId>([\w-]{11})<\/yt:videoId>[\s\S]*?<title>(.*?)<\/title>/g;

interface PlaylistVideo {
  id: string;
  title: string;
}

const decodeXml = (value: string) =>
  value
    .replace(/&quot;/g, '"')
    .replace(/&(?:#39|apos);/g, "'")
    .replace(/&amp;/g, "&");

const parseFeed = (xml: string): PlaylistVideo[] =>
  [...xml.matchAll(VIDEO_PATTERN)].map(([, id, title]) => ({
    id,
    title: decodeXml(title),
  }));

const getPlaylistVideos = async (
  playlistId: string,
  limit: number
): Promise<PlaylistVideo[]> => {
  try {
    const response = await fetch(
      `${PLAYLIST_FEED_URL}?playlist_id=${encodeURIComponent(playlistId)}`,
      {
        next: { revalidate: REVALIDATE_SECONDS },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      }
    );

    if (!response.ok) {
      return [];
    }

    return parseFeed(await response.text()).slice(0, limit);
  } catch (error) {
    console.error("Unable to load the YouTube playlist feed", error);

    return [];
  }
};

export { getPlaylistVideos };

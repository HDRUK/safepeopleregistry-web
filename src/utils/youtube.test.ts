import { getPlaylistVideos } from "./youtube";

const PLAYLIST_ID = "test-playlist";

const entry = (id: string, title: string) => `
  <entry>
    <id>yt:video:${id}</id>
    <yt:videoId>${id}</yt:videoId>
    <title>${title}</title>
    <media:group><media:title>Media ${title}</media:title></media:group>
  </entry>`;

const feed = (...entries: string[]) => `<?xml version="1.0" encoding="UTF-8"?>
  <feed>
    <title>Playlist title</title>
    ${entries.join("")}
  </feed>`;

const mockFeed = (body: string, ok = true) =>
  jest.mocked(global.fetch).mockResolvedValue({
    ok,
    text: async () => body,
  } as Response);

describe("getPlaylistVideos", () => {
  beforeAll(() => {
    // jsdom doesn't implement AbortSignal.timeout
    AbortSignal.timeout ??= () => new AbortController().signal;
  });

  afterEach(() => {
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining(`playlist_id=${PLAYLIST_ID}`),
      expect.anything()
    );
  });

  it("returns no videos when the request fails", async () => {
    jest.mocked(global.fetch).mockRejectedValue(new Error("Network error"));

    await expect(getPlaylistVideos(PLAYLIST_ID, 3)).resolves.toEqual([]);
  });

  it("returns no videos when YouTube responds with an error", async () => {
    mockFeed(feed(entry("aaaaaaaaaaa", "First")), false);

    await expect(getPlaylistVideos(PLAYLIST_ID, 3)).resolves.toEqual([]);
  });

  it("returns no videos when the response is not a feed", async () => {
    mockFeed("<html><title>Consent</title></html>");

    await expect(getPlaylistVideos(PLAYLIST_ID, 3)).resolves.toEqual([]);
  });

  it("skips entries without a valid video id", async () => {
    mockFeed(feed(entry("../not-valid", "Bad"), entry("bbbbbbbbbbb", "Good")));

    await expect(getPlaylistVideos(PLAYLIST_ID, 3)).resolves.toEqual([
      { id: "bbbbbbbbbbb", title: "Good" },
    ]);
  });

  it("returns only the top videos, in playlist order", async () => {
    mockFeed(
      feed(
        entry("ccccccccccc", "First"),
        entry("aaaaaaaaaaa", "Second"),
        entry("bbbbbbb-_bb", "Third"),
        entry("ddddddddddd", "Fourth")
      )
    );

    await expect(getPlaylistVideos(PLAYLIST_ID, 3)).resolves.toEqual([
      { id: "ccccccccccc", title: "First" },
      { id: "aaaaaaaaaaa", title: "Second" },
      { id: "bbbbbbb-_bb", title: "Third" },
    ]);
  });

  it("decodes escaped characters in titles once", async () => {
    mockFeed(
      feed(entry("aaaaaaaaaaa", "Users &amp; &quot;Orgs&quot; &amp;lt;"))
    );

    const [video] = await getPlaylistVideos(PLAYLIST_ID, 3);

    expect(video.title).toBe('Users & "Orgs" &lt;');
  });
});

import { getPlaylistVideos } from "@/utils/youtube";
import { render, screen } from "@testing-library/react";
import ProductVideo from "./ProductVideo";

jest.mock("next-intl/server", () => ({
  getTranslations: async () => (key: string) => key,
}));

jest.mock("@/organisms/AuthButtons", () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock("@/utils/youtube", () => ({
  getPlaylistVideos: jest.fn(),
}));

const getPlayers = () => screen.getAllByTitle(/.+/);

describe("<ProductVideo />", () => {
  it("falls back to the playlist player when no videos are available", async () => {
    jest.mocked(getPlaylistVideos).mockResolvedValue([]);

    render(await ProductVideo());

    const players = getPlayers();

    expect(players).toHaveLength(1);
    expect(players[0]).toHaveAttribute(
      "src",
      expect.stringContaining("/embed/videoseries?list=")
    );
  });

  it("renders a separately titled player for each of the top three videos", async () => {
    jest.mocked(getPlaylistVideos).mockResolvedValue([
      { id: "aaaaaaaaaaa", title: "Custodian walkthrough" },
      { id: "bbbbbbbbbbb", title: "Organisation walkthrough" },
      { id: "ccccccccccc", title: "User walkthrough" },
    ]);

    render(await ProductVideo());

    expect(getPlaylistVideos).toHaveBeenCalledWith(expect.any(String), 3);
    expect(
      getPlayers().map(player => [
        player.getAttribute("title"),
        player.getAttribute("src"),
      ])
    ).toEqual([
      ["Custodian walkthrough", "https://www.youtube.com/embed/aaaaaaaaaaa"],
      ["Organisation walkthrough", "https://www.youtube.com/embed/bbbbbbbbbbb"],
      ["User walkthrough", "https://www.youtube.com/embed/ccccccccccc"],
    ]);
  });
});

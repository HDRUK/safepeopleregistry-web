import YoutubeVideo from "@/components/YoutubeVideo/YoutubeVideo";
import AuthButtons from "@/organisms/AuthButtons";
import { getPlaylistVideos } from "@/utils/youtube";
import { Box, SxProps, Theme, Typography } from "@mui/material";
import { getTranslations } from "next-intl/server";

const NAMESPACE_TRANSLATIONS = "HowItWorks";
const VIDEO_HEADING_ID = "demo-video-title";
const YOUTUBE_PLAYLIST_ID = "PLBI5k9SgYrItRrYeOpErLZ2yuQ4xvoUgM";
const VIDEO_COUNT = 3;

const styledContent: SxProps<Theme> = {
  backgroundColor: "common.white",
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  alignItems: "center",
  p: 3,
  width: "100%",
  color: "common.black",
};

const styledVideos: SxProps<Theme> = {
  display: "grid",
  gridTemplateColumns: { xs: "1fr", md: `repeat(${VIDEO_COUNT}, 1fr)` },
  columnGap: 3,
  width: "100%",
};

export default async function ProductVideo() {
  const t = await getTranslations(NAMESPACE_TRANSLATIONS);
  const videos = await getPlaylistVideos(YOUTUBE_PLAYLIST_ID, VIDEO_COUNT);

  return (
    <Box
      sx={styledContent}
      component="section"
      aria-labelledby={VIDEO_HEADING_ID}>
      <Typography variant="h5" id={VIDEO_HEADING_ID} component="h2">
        {t("videoIntro")}
      </Typography>
      {videos.length ? (
        <Box sx={styledVideos}>
          {videos.map(({ id, title }) => (
            <YoutubeVideo key={id} videoId={id} title={title} />
          ))}
        </Box>
      ) : (
        <YoutubeVideo videoId={`videoseries?list=${YOUTUBE_PLAYLIST_ID}`} />
      )}
      <AuthButtons />
    </Box>
  );
}

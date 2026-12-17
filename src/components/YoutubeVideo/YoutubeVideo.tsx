import { Box } from "@mui/system";

const YOUTUBE_MAX_WIDTH = 854;
const DEFAULT_YOUTUBE_VIDEO_ID = "kYLO_7gtBRo?si=sfXW1gOBlgS-5Str";

interface YoutubeVideoProps {
  videoId?: string;
  title?: string;
}

export default function YoutubeVideo({
  videoId = DEFAULT_YOUTUBE_VIDEO_ID,
  title = "YouTube video player",
}: YoutubeVideoProps) {
  return (
    <Box
      sx={{
        mt: 2,
        mb: 3,
        width: "100%",
        maxWidth: YOUTUBE_MAX_WIDTH,
        mx: "auto",
        aspectRatio: "16 / 9",
      }}>
      <iframe
        src={`https://www.youtube.com/embed/${videoId}`}
        title={title}
        style={{
          width: "100%",
          height: "100%",
          border: 0,
        }}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
      />
    </Box>
  );
}

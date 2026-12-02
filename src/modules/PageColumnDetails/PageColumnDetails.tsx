import { Box, Grid, GridProps } from "@mui/material";
import { stickyColumn } from "@/consts/styles";

type PageColumnDetailsProps = GridProps & {
  sticky?: boolean;
  stickyLabel?: string;
};

export default function PageColumnDetails({
  children,
  sticky = false,
  stickyLabel,
  ...restProps
}: PageColumnDetailsProps) {
  return (
    <Grid size={{ xs: 12, lg: 3 }} pb={3} {...restProps}>
      {sticky ? (
        <Box
          role="region"
          aria-label={stickyLabel}
          tabIndex={0}
          sx={stickyColumn}>
          {children}
        </Box>
      ) : (
        children
      )}
    </Grid>
  );
}

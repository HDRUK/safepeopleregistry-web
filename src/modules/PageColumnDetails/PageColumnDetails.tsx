"use client";

import { Box, Grid, GridProps } from "@mui/material";
import { UIEvent, useEffect, useRef } from "react";
import { stickyColumn } from "@/consts/styles";
import { usePathname } from "@/i18n/routing";

const scrollPositions: Record<string, number> = {};

type PageColumnDetailsProps = GridProps & {
  sticky?: boolean;
  stickyLabel?: string;
  preserveScroll?: boolean;
};

export default function PageColumnDetails({
  children,
  sticky = false,
  stickyLabel,
  preserveScroll = false,
  ...restProps
}: PageColumnDetailsProps) {
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname() ?? "";
  const scrollKey = pathname.substring(0, pathname.lastIndexOf("/"));

  useEffect(() => {
    if (preserveScroll && ref.current) {
      ref.current.scrollTop = scrollPositions[scrollKey] ?? 0;
    }
  }, [preserveScroll, scrollKey]);

  const handleScroll = (e: UIEvent<HTMLDivElement>) => {
    scrollPositions[scrollKey] = e.currentTarget.scrollTop;
  };

  return (
    <Grid size={{ xs: 12, lg: 3 }} pb={3} {...restProps}>
      {sticky ? (
        <Box
          ref={ref}
          role="region"
          aria-label={stickyLabel}
          tabIndex={0}
          sx={stickyColumn}
          onScroll={preserveScroll ? handleScroll : undefined}>
          {children}
        </Box>
      ) : (
        children
      )}
    </Grid>
  );
}

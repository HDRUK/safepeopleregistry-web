import { Box, BoxProps } from "@mui/material";

export interface DeclarationTextProps extends BoxProps {
  text?: string | null;
  label: string;
  maxHeight?: number | string;
}

// Declaration text is pasted in by a Custodian, so it is only ever rendered as
// text (never as HTML). Line breaks are kept with pre-wrap.
export default function DeclarationText({
  text,
  label,
  maxHeight = 457,
  sx,
  ...restProps
}: DeclarationTextProps) {
  return (
    <Box
      role="region"
      aria-label={label}
      tabIndex={0}
      sx={{
        whiteSpace: "pre-wrap",
        overflowY: "auto",
        maxHeight,
        p: 2,
        border: 1,
        borderColor: "divider",
        borderRadius: 1,
        backgroundColor: "#fff",
        ...sx,
      }}
      {...restProps}>
      {text}
    </Box>
  );
}

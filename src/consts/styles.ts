const STICKY_COLUMN_OFFSET = 16;

const dndDragRotate = {
  animation: "spin 0.2s linear",
  "@keyframes spin": {
    "100%": {
      transform: "rotate(10deg)",
    },
  },
};

const statusTooltipSlotProps = {
  tooltip: { sx: { backgroundColor: "neutralGrey.contrastText" } },
  arrow: { sx: { color: "neutralGrey.contrastText" } },
};

const stickyColumn = {
  overscrollBehavior: "contain",
  position: { lg: "sticky" },
  top: { lg: STICKY_COLUMN_OFFSET },
  maxHeight: { lg: `calc(100vh - ${STICKY_COLUMN_OFFSET * 2}px)` },
  overflowY: { lg: "auto" },
};

export { dndDragRotate, statusTooltipSlotProps, stickyColumn };

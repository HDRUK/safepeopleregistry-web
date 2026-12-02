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
  top: { lg: 16 },
  maxHeight: { lg: "calc(100vh - 32px)" },
  overflowY: { lg: "auto" },
};

export { dndDragRotate, statusTooltipSlotProps, stickyColumn };

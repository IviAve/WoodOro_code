
export type WoodBoardHole = {
  x: number;
  y: number;
};

export const BOARD_ROWS = [
  2, 4, 6, 8, 8, 6, 4, 2,
];

export const BOARD_HOLES: WoodBoardHole[] = (() => {
  const holes: WoodBoardHole[] = [];

  const horizontalGap = 110;
  const verticalGap = 110;

  const centerX = 500;
  const centerY = 500;

  BOARD_ROWS.forEach((count, rowIndex) => {
    for (let i = 0; i < count; i++) {
      holes.push({
        x:
          centerX +
          (i - (count - 1) / 2) * horizontalGap,
        y:
          centerY +
          (rowIndex - (BOARD_ROWS.length - 1) / 2) *
            verticalGap,
      });
    }
  });

  return holes;
})();

export const BOARD_HOLE_COUNT = BOARD_HOLES.length;


import type { BoardHole } from "@/components/WoodenBoard";
import type { BeadPosition } from "@/components/WoodenPiece";
import type { WoodColor } from "@/theme/woodColors";

export type PiecePosition = {
  x: number;
  y: number;
};

export type GamePiece = {
  id: number;
  color: WoodColor;
  beads: BeadPosition[];
};
const BEAD_RADIUS = 38;
const PIECE_PADDING = 5;

export function getPieceBounds(beads: BeadPosition[], scale: number) {
  const minX =
    Math.min(...beads.map((bead) => bead.x)) -
    BEAD_RADIUS -
    PIECE_PADDING;

  const minY =
    Math.min(...beads.map((bead) => bead.y)) -
    BEAD_RADIUS -
    PIECE_PADDING;

  return {
    minX,
    minY,
    width:
      (Math.max(...beads.map((bead) => bead.x)) -
        minX +
        BEAD_RADIUS +
        PIECE_PADDING) *
      scale,
    height:
      (Math.max(...beads.map((bead) => bead.y)) -
        minY +
        BEAD_RADIUS +
        PIECE_PADDING) *
      scale,
  };
}

export function rotateBeads(
  beads: BeadPosition[],
  quarterTurns: number
): BeadPosition[] {
  let result = beads.map(({ x, y }) => ({ x, y }));

  for (let i = 0; i < quarterTurns % 4; i++) {
    result = result.map(({ x, y }) => ({
      x: -y,
      y: x,
    }));
  }

  const minX = Math.min(...result.map((b) => b.x));
  const minY = Math.min(...result.map((b) => b.y));

  return result.map(({ x, y }) => ({
    x: x - minX,
    y: y - minY,
  }));
}

type GameLogicParams = {
  pieces: GamePiece[];
  boardHoles: BoardHole[];
  placedPieces: Record<number, PiecePosition>;
  rotations: Record<number, number>;
  scale: number;
  excludedPieceId: number;
};

export function getOccupiedHoles({
  pieces,
  boardHoles,
  placedPieces,
  rotations,
  scale,
  excludedPieceId,
}: GameLogicParams): Set<number> {
  const occupied = new Set<number>();

  pieces.forEach((piece) => {
    if (piece.id === excludedPieceId) return;

    const position = placedPieces[piece.id];
    if (!position) return;

    const beads = rotateBeads(
      piece.beads,
      rotations[piece.id] ?? 0
    );

    const bounds = getPieceBounds(beads, scale);

    beads.forEach((bead) => {
      const beadX =
        (position.x +
          (bead.x - bounds.minX) * scale) /
        scale;

      const beadY =
        (position.y +
          (bead.y - bounds.minY) * scale) /
        scale;

      const holeIndex = boardHoles.findIndex(
        (hole) =>
          Math.abs(hole.x - beadX) < 1 &&
          Math.abs(hole.y - beadY) < 1
      );

      if (holeIndex !== -1) {
        occupied.add(holeIndex);
      }
    });
  });

  return occupied;
}

type SnapParams = {
  beads: BeadPosition[];
  position: PiecePosition;
  boardHoles: BoardHole[];
  scale: number;
  occupiedHoles: Set<number>;
};

export function getSnappedPosition({
  beads,
  position,
  boardHoles,
  scale,
  occupiedHoles,
}: SnapParams): PiecePosition | null {
  const bounds = getPieceBounds(beads, scale);
  const firstBead = beads[0];

  const firstX =
    position.x + (firstBead.x - bounds.minX) * scale;

  const firstY =
    position.y + (firstBead.y - bounds.minY) * scale;

  let nearestIndex = -1;
  let nearestDistance = Infinity;

  boardHoles.forEach((hole, index) => {
    if (occupiedHoles.has(index)) return;

    const distance = Math.hypot(
      firstX - hole.x * scale,
      firstY - hole.y * scale
    );

    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearestIndex = index;
    }
  });

  if (nearestIndex === -1 || nearestDistance > 14) {
    return null;
  }

  const target = boardHoles[nearestIndex];

  const snappedPosition = {
    x: target.x * scale - (firstBead.x - bounds.minX) * scale,
    y: target.y * scale - (firstBead.y - bounds.minY) * scale,
  };

  for (const bead of beads) {
    const beadX =
      snappedPosition.x + (bead.x - bounds.minX) * scale;

    const beadY =
      snappedPosition.y + (bead.y - bounds.minY) * scale;

    const index = boardHoles.findIndex(
      (hole) =>
        Math.abs(hole.x * scale - beadX) < 1 &&
        Math.abs(hole.y * scale - beadY) < 1
    );

    if (index === -1 || occupiedHoles.has(index)) {
      return null;
    }
  }

  return snappedPosition;
}

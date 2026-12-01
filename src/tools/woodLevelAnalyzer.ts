
// import { BOARD_HOLES } from "../data/woodBoard";
// import type { WoodLevel, WoodPiece } from "../data/woodLevels";
// import { solveWoodLevel } from "../data/woodSolver";

// export type PieceMoveStats = {
//   pieceId: number;
//   beadCount: number;
//   possiblePlacements: number;
// };

// export type WoodLevelAnalysis = {
//   levelId: number;
//   valid: boolean;
//   solutionCount: number;
//   solutionLabel: string;
//   complete: boolean;
//   nodesVisited: number;
//   reason: string;
//   pieceStats: PieceMoveStats[];
//   totalPossiblePlacements: number;
//   mostRestrictedPiece: number | null;
// };

// type Cell = {
//   x: number;
//   y: number;
// };

// const GAP = 110;

// // Нормализиране без промяна на ориентацията.
// const normalizeShape = (cells: Cell[]): Cell[] => {
//   const minX = Math.min(...cells.map((cell) => cell.x));
//   const minY = Math.min(...cells.map((cell) => cell.y));

//   return cells
//     .map((cell) => ({
//       x: cell.x - minX,
//       y: cell.y - minY,
//     }))
//     .sort((a, b) => a.y - b.y || a.x - b.x);
// };

// const boardCoordinates: Cell[] = BOARD_HOLES.map((hole) => ({
//   x: Math.round(hole.x / GAP),
//   y: Math.round(hole.y / GAP),
// }));

// const boardLookup = new Map<string, number>();

// boardCoordinates.forEach((cell, index) => {
//   boardLookup.set(`${cell.x},${cell.y}`, index);
// });

// const getPieceCells = (piece: WoodPiece): Cell[] =>
//   normalizeShape(
//     piece.holeIndices.map((index) => ({
//       x: boardCoordinates[index].x,
//       y: boardCoordinates[index].y,
//     }))
//   );

// // Връща всички възможни позиции на фигурата.
// // Завъртане не се допуска.
// const getPiecePlacements = (
//   piece: WoodPiece,
//   occupiedIndices: number[] = []
// ): number[][] => {
//   const shape = getPieceCells(piece);
//   const occupied = new Set(occupiedIndices);
//   const placements = new Map<string, number[]>();

//   // Всяка клетка на фигурата може да съвпадне
//   // с всеки отвор на дъската.
//   for (const shapeCell of shape) {
//     for (const boardCell of boardCoordinates) {
//       const offsetX = boardCell.x - shapeCell.x;
//       const offsetY = boardCell.y - shapeCell.y;

//       const indices: number[] = [];
//       let valid = true;

//       for (const cell of shape) {
//         const index = boardLookup.get(
//           `${cell.x + offsetX},${cell.y + offsetY}`
//         );

//         if (index === undefined || occupied.has(index)) {
//           valid = false;
//           break;
//         }

//         indices.push(index);
//       }

//       if (!valid) continue;

//       indices.sort((a, b) => a - b);

//       const key = indices.join(",");

//       placements.set(key, indices);
//     }
//   }

//   return [...placements.values()];
// };

// const countPlacements = (piece: WoodPiece): number =>
//   getPiecePlacements(piece).length;

// export const analyzeWoodLevel = (
//   level: WoodLevel,
//   maxSolutions = 400,
//   nodeLimit = 2000000
// ): WoodLevelAnalysis => {
//   const allIndices = level.pieces.flatMap(
//     (piece) => piece.holeIndices
//   );

//   const valid =
//     allIndices.length === BOARD_HOLES.length &&
//     new Set(allIndices).size === allIndices.length &&
//     allIndices.every(
//       (index) =>
//         Number.isInteger(index) &&
//         index >= 0 &&
//         index < BOARD_HOLES.length
//     ) &&
//     level.pieces.every(
//       (piece) => piece.holeIndices.length > 0
//     );

//   if (!valid) {
//     return {
//       levelId: level.id,
//       valid: false,
//       solutionCount: 0,
//       solutionLabel: "INVALID",
//       complete: false,
//       nodesVisited: 0,
//       reason: "invalid-level",
//       pieceStats: [],
//       totalPossiblePlacements: 0,
//       mostRestrictedPiece: null,
//     };
//   }

//   const result = solveWoodLevel(
//     level,
//     maxSolutions,
//     nodeLimit
//   );

//   const pieceStats: PieceMoveStats[] = level.pieces.map(
//     (piece) => ({
//       pieceId: piece.id,
//       beadCount: piece.holeIndices.length,
//       possiblePlacements: countPlacements(piece),
//     })
//   );

//   const sorted = [...pieceStats].sort(
//     (a, b) =>
//       a.possiblePlacements - b.possiblePlacements
//   );

//   return {
//     levelId: level.id,
//     valid: true,
//     solutionCount: result.solutionCount,
//     solutionLabel:
//       result.reason === "solution-limit"
//         ? `${maxSolutions}+`
//         : result.reason === "node-limit"
//           ? `at least ${result.solutionCount}`
//           : String(result.solutionCount),
//     complete: result.complete,
//     nodesVisited: result.nodesVisited,
//     reason: result.reason,
//     pieceStats,
//     totalPossiblePlacements: pieceStats.reduce(
//       (sum, piece) => sum + piece.possiblePlacements,
//       0
//     ),
//     mostRestrictedPiece: sorted[0]?.pieceId ?? null,
//   };
// };

// export const analyzeRemainingMoves = (
//   level: WoodLevel,
//   placedPieceIds: number[]
// ) => {
//   const placed = new Set(placedPieceIds);

//   const occupiedIndices = level.pieces
//     .filter((piece) => placed.has(piece.id))
//     .flatMap((piece) => piece.holeIndices);

//   const occupied = new Set(occupiedIndices);

//   const remainingPieces = level.pieces.filter(
//     (piece) => !placed.has(piece.id)
//   );

//   const moves = remainingPieces.map((piece) => ({
//     pieceId: piece.id,
//     beadCount: piece.holeIndices.length,
//     freePlacements: getPiecePlacements(
//       piece,
//       [...occupied]
//     ).length,
//   }));

//   const sortedMoves = [...moves].sort(
//     (a, b) => a.freePlacements - b.freePlacements
//   );

//   return {
//     placedPieces: placed.size,
//     remainingPieces: remainingPieces.length,
//     occupiedHoles: occupied.size,
//     emptyHoles: BOARD_HOLES.length - occupied.size,
//     moves,
//     deadEnd: moves.some(
//       (move) => move.freePlacements === 0
//     ),
//     mostRestrictedPiece:
//       sortedMoves[0]?.pieceId ?? null,
//   };
// };





import { BOARD_HOLES } from "../data/woodBoard";
import type { WoodLevel, WoodPiece } from "../data/woodLevels";
import { solveWoodLevel } from "../data/woodSolver";

export type PieceMoveStats = {
  pieceId: number;
  beadCount: number;
  possiblePlacements: number;
};

export type WoodLevelAnalysis = {
  levelId: number;
  valid: boolean;
  solutionCount: number;
  solutionLabel: string;
  complete: boolean;
  nodesVisited: number;
  reason: string;
  pieceStats: PieceMoveStats[];
  totalPossiblePlacements: number;
  mostRestrictedPiece: number | null;
};

type Cell = {
  x: number;
  y: number;
};

const GAP = 110;

const normalizeShape = (cells: Cell[]): Cell[] => {
  const minX = Math.min(...cells.map((cell) => cell.x));
  const minY = Math.min(...cells.map((cell) => cell.y));

  return cells
    .map((cell) => ({
      x: cell.x - minX,
      y: cell.y - minY,
    }))
    .sort((a, b) => a.y - b.y || a.x - b.x);
};

const getShapeKey = (cells: Cell[]): string =>
  cells.map((cell) => `${cell.x},${cell.y}`).join("|");

// Генерираме четирите ориентации.
// Симетричните повторения се премахват.
const getOrientations = (cells: Cell[]): Cell[][] => {
  const orientations: Cell[][] = [];
  const seen = new Set<string>();

  let current = normalizeShape(cells);

  for (let i = 0; i < 4; i++) {
    const normalized = normalizeShape(current);
    const key = getShapeKey(normalized);

    if (!seen.has(key)) {
      seen.add(key);
      orientations.push(normalized);
    }

    current = current.map((cell) => ({
      x: -cell.y,
      y: cell.x,
    }));
  }

  return orientations;
};

const boardCoordinates: Cell[] = BOARD_HOLES.map((hole) => ({
  x: Math.round(hole.x / GAP),
  y: Math.round(hole.y / GAP),
}));

const boardLookup = new Map<string, number>();

boardCoordinates.forEach((cell, index) => {
  boardLookup.set(`${cell.x},${cell.y}`, index);
});

const getPieceCells = (piece: WoodPiece): Cell[] =>
  normalizeShape(
    piece.holeIndices.map((index) => ({
      x: boardCoordinates[index].x,
      y: boardCoordinates[index].y,
    }))
  );

// Връща всички възможни позиции на фигурата,
// включително след завъртане.
const getPiecePlacements = (
  piece: WoodPiece,
  occupiedIndices: number[] = []
): number[][] => {
  const orientations = getOrientations(getPieceCells(piece));
  const occupied = new Set(occupiedIndices);
  const placements = new Map<string, number[]>();

  for (const shape of orientations) {
    for (const shapeCell of shape) {
      for (const boardCell of boardCoordinates) {
        const offsetX = boardCell.x - shapeCell.x;
        const offsetY = boardCell.y - shapeCell.y;

        const indices: number[] = [];
        let valid = true;

        for (const cell of shape) {
          const index = boardLookup.get(
            `${cell.x + offsetX},${cell.y + offsetY}`
          );

          if (index === undefined || occupied.has(index)) {
            valid = false;
            break;
          }

          indices.push(index);
        }

        if (!valid) continue;

        indices.sort((a, b) => a - b);

        const key = indices.join(",");

        placements.set(key, indices);
      }
    }
  }

  return [...placements.values()];
};

const countPlacements = (piece: WoodPiece): number =>
  getPiecePlacements(piece).length;

export const analyzeWoodLevel = (
  level: WoodLevel,
  maxSolutions = 400,
  nodeLimit = 2000000
): WoodLevelAnalysis => {
  const allIndices = level.pieces.flatMap(
    (piece) => piece.holeIndices
  );

  const valid =
    allIndices.length === BOARD_HOLES.length &&
    new Set(allIndices).size === allIndices.length &&
    allIndices.every(
      (index) =>
        Number.isInteger(index) &&
        index >= 0 &&
        index < BOARD_HOLES.length
    ) &&
    level.pieces.every(
      (piece) => piece.holeIndices.length > 0
    );

  if (!valid) {
    return {
      levelId: level.id,
      valid: false,
      solutionCount: 0,
      solutionLabel: "INVALID",
      complete: false,
      nodesVisited: 0,
      reason: "invalid-level",
      pieceStats: [],
      totalPossiblePlacements: 0,
      mostRestrictedPiece: null,
    };
  }

  const result = solveWoodLevel(
    level,
    maxSolutions,
    nodeLimit
  );

  const pieceStats: PieceMoveStats[] = level.pieces.map(
    (piece) => ({
      pieceId: piece.id,
      beadCount: piece.holeIndices.length,
      possiblePlacements: countPlacements(piece),
    })
  );

  const sorted = [...pieceStats].sort(
    (a, b) =>
      a.possiblePlacements - b.possiblePlacements
  );

  return {
    levelId: level.id,
    valid: true,
    solutionCount: result.solutionCount,
    solutionLabel:
      result.reason === "solution-limit"
        ? `${maxSolutions}+`
        : result.reason === "node-limit"
          ? `at least ${result.solutionCount}`
          : String(result.solutionCount),
    complete: result.complete,
    nodesVisited: result.nodesVisited,
    reason: result.reason,
    pieceStats,
    totalPossiblePlacements: pieceStats.reduce(
      (sum, piece) => sum + piece.possiblePlacements,
      0
    ),
    mostRestrictedPiece: sorted[0]?.pieceId ?? null,
  };
};

export const analyzeRemainingMoves = (
  level: WoodLevel,
  placedPieceIds: number[]
) => {
  const placed = new Set(placedPieceIds);

  const occupiedIndices = level.pieces
    .filter((piece) => placed.has(piece.id))
    .flatMap((piece) => piece.holeIndices);

  const occupied = new Set(occupiedIndices);

  const remainingPieces = level.pieces.filter(
    (piece) => !placed.has(piece.id)
  );

  const moves = remainingPieces.map((piece) => ({
    pieceId: piece.id,
    beadCount: piece.holeIndices.length,
    freePlacements: getPiecePlacements(
      piece,
      [...occupied]
    ).length,
  }));

  const sortedMoves = [...moves].sort(
    (a, b) => a.freePlacements - b.freePlacements
  );

  return {
    placedPieces: placed.size,
    remainingPieces: remainingPieces.length,
    occupiedHoles: occupied.size,
    emptyHoles: BOARD_HOLES.length - occupied.size,
    moves,
    deadEnd: moves.some(
      (move) => move.freePlacements === 0
    ),
    mostRestrictedPiece:
      sortedMoves[0]?.pieceId ?? null,
  };
};

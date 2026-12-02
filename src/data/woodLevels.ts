
import { BOARD_HOLES } from "./woodBoard";

import type { WoodColor } from "@/theme/woodColors";


export type WoodPiece = {
  id: number;
  color: WoodColor;
  holeIndices: number[];
};

export type WoodSolutionPlacement = {
  pieceId: number;
  holeIndices: number[];
};

export type WoodDifficulty =
  | "VERY EASY"
  | "EASY"
  | "MEDIUM"
  | "HARD"
  | "EXTREME";
  


export type WoodLevel = {
  id: number;
  pieces: WoodPiece[];
  difficulty: WoodDifficulty | null;
  solutionCount: number | null;
  hintPieceIds: number[];
  solution: WoodSolutionPlacement[] | null;
};

export const woodLevels: WoodLevel[] = [
  {
    id: 1,
    difficulty: null,
    solutionCount: null,
    hintPieceIds: [],
    solution: null,
    pieces: [
      {
        id: 1,
        color: "oak",
        holeIndices: [0, 3, 8, 9, 10, 16],
      },
      {
        id: 2,
        color: "honey",
        holeIndices: [1, 4, 5],
      },
      {
        id: 3,
        color: "walnut",
        holeIndices: [2, 6, 7, 13, 14],
      },
      {
        id: 4,
        color: "mahogany",
        holeIndices: [11, 17, 18, 24, 25],
      },
      {
        id: 5,
        color: "ebony",
        holeIndices: [12, 20, 21, 28],
      },
      {
        id: 6,
        color: "walnut",
        holeIndices: [15, 22, 23, 30],
      },
      {
        id: 7,
        color: "honey",
        holeIndices: [19, 26, 27, 33],
      },
      {
        id: 8,
        color: "mahogany",
        holeIndices: [29, 34, 35],
      },
      {
        id: 9,
        color: "ebony",
        holeIndices: [31, 32, 37],
      },
      {
        id: 10,
        color: "oak",
        holeIndices: [36, 38, 39],
      },
    ],
  },
];


export const validateWoodLevel = (level: WoodLevel) => {
  const indices = level.pieces.flatMap(
    (piece) => piece.holeIndices
  );

  const uniqueIndices = new Set(indices);

  return {
    totalHoles: indices.length,
    uniqueHoles: uniqueIndices.size,
    duplicates: indices.length - uniqueIndices.size,
    missingHoles: Array.from(
      { length: 40 },
      (_, index) => index
    ).filter((index) => !uniqueIndices.has(index)),
    invalidIndices: indices.filter(
      (index) => index < 0 || index >= 40
    ),
  };
};


export const validatePieceConnections = (level: WoodLevel) => {
  return level.pieces.map((piece) => {
    const indices = piece.holeIndices;
    const visited = new Set<number>();

    if (indices.length === 0) {
      return {
        pieceId: piece.id,
        connected: false,
      };
    }

    const queue = [indices[0]];
    visited.add(indices[0]);

    while (queue.length > 0) {
      const currentIndex = queue.shift()!;
      const current = BOARD_HOLES[currentIndex];

      if (!current) continue;

      indices.forEach((nextIndex) => {
        if (visited.has(nextIndex)) return;

        const next = BOARD_HOLES[nextIndex];
        if (!next) return;

        const dx = Math.abs(current.x - next.x);
        const dy = Math.abs(current.y - next.y);

        if (
          (dx === 110 && dy === 0) ||
          (dx === 0 && dy === 110)
        ) {
          visited.add(nextIndex);
          queue.push(nextIndex);
        }
      });
    }

    return {
      pieceId: piece.id,
      connected: visited.size === indices.length,
      beads: indices.length,
      reached: visited.size,
    };
  });
};
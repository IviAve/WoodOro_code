
import { BOARD_HOLES } from "./woodBoard";
import type { WoodLevel, WoodPiece } from "./woodLevels";

type Cell = {
  x: number;
  y: number;
};

type ShapeGroup = {
  key: string;
  cells: Cell[];
  count: number;
  pieceIds: number[];
};

type Placement = {
  groupIndex: number;
  holeIndices: number[];
  mask: bigint;
};



export type SolverPlacement = {
  pieceId: number;
  holeIndices: number[];
};

export type SolverResult = {
  solutionCount: number;
  solution: SolverPlacement[] | null;
  complete: boolean;
  stopped: boolean;
  nodesVisited: number;
  reason:
  | "completed"
  | "solution-limit"
  | "node-limit"
  | "invalid-level";
};

const GAP = 110;

const normalize = (cells: Cell[]): Cell[] => {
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

// Завъртане на 90 градуса.
const rotateShape = (cells: Cell[]): Cell[] =>
  normalize(
    cells.map((cell) => ({
      x: -cell.y,
      y: cell.x,
    }))
  );

// Връща уникалните ориентации на фигурата.
// Симетричните завъртания се премахват.
const getOrientations = (cells: Cell[]): Cell[][] => {
  const orientations: Cell[][] = [];
  const seen = new Set<string>();

  let current = normalize(cells);

  for (let i = 0; i < 4; i++) {
    const key = getShapeKey(current);

    if (!seen.has(key)) {
      seen.add(key);
      orientations.push(current);
    }

    current = rotateShape(current);
  }

  return orientations;
};

// Канонична форма: най-малкият ключ измежду
// четирите възможни завъртания.
const getCanonicalShape = (
  cells: Cell[]
): { key: string; cells: Cell[] } => {
  const orientations = getOrientations(cells);

  let bestCells = orientations[0];
  let bestKey = getShapeKey(bestCells);

  for (let i = 1; i < orientations.length; i++) {
    const key = getShapeKey(orientations[i]);

    if (key < bestKey) {
      bestKey = key;
      bestCells = orientations[i];
    }
  }

  return {
    key: bestKey,
    cells: bestCells,
  };
};

const getPieceCells = (piece: WoodPiece): Cell[] => {
  return normalize(
    piece.holeIndices.map((index) => ({
      x: Math.round(BOARD_HOLES[index].x / GAP),
      y: Math.round(BOARD_HOLES[index].y / GAP),
    }))
  );
};

// Групираме еднаквите фигури независимо от ориентацията.
// ID и цвят не създават нова геометрична фигура.
const createShapeGroups = (level: WoodLevel): ShapeGroup[] => {
  const groups = new Map<string, ShapeGroup>();

  for (const piece of level.pieces) {
    const cells = getPieceCells(piece);
    const canonical = getCanonicalShape(cells);

    const existing = groups.get(canonical.key);

    if (existing) {
      existing.count++;
      existing.pieceIds.push(piece.id);
    } else {
      groups.set(canonical.key, {
        key: canonical.key,
        cells: canonical.cells,
        count: 1,
        pieceIds: [piece.id],
      });
    }
  }

  return [...groups.values()];
};

const createPlacements = (
  group: ShapeGroup,
  groupIndex: number,
  boardLookup: Map<string, number>,
  boardCoordinates: Cell[]
): Placement[] => {
  const placements: Placement[] = [];
  const seen = new Set<string>();

  // Проверяваме всяка уникална ротация.
  for (const orientation of getOrientations(group.cells)) {
    // Всяка клетка на фигурата може да съвпадне
    // с всеки отвор на дъската.
    for (const shapeCell of orientation) {
      for (const boardCell of boardCoordinates) {
        const offsetX = boardCell.x - shapeCell.x;
        const offsetY = boardCell.y - shapeCell.y;

        const indices: number[] = [];
        let valid = true;

        for (const cell of orientation) {
          const key = `${cell.x + offsetX},${cell.y + offsetY}`;
          const index = boardLookup.get(key);

          if (index === undefined) {
            valid = false;
            break;
          }

          indices.push(index);
        }

        if (!valid) continue;

        indices.sort((a, b) => a - b);

        const placementKey = indices.join(",");

        // Една и съща позиция не трябва да се брои
        // повторно заради симетрия или различна ротация.
        if (seen.has(placementKey)) continue;

        seen.add(placementKey);

        let mask = 0n;

        for (const index of indices) {
          mask |= 1n << BigInt(index);
        }

        placements.push({
          groupIndex,
          holeIndices: indices,
          mask,
        });
      }
    }
  }

  return placements;
};

export const solveWoodLevel = (
  level: WoodLevel,
  maxSolutions = 10000,
  nodeLimit = 2000000
): SolverResult => {
  const invalidResult: SolverResult = {
    solutionCount: 0,
    solution: null,
    complete: false,
    stopped: false,
    nodesVisited: 0,
    reason: "invalid-level",
  };

  const boardSize = BOARD_HOLES.length;

  if (
    !level ||
    !Array.isArray(level.pieces) ||
    level.pieces.length === 0 ||
    !Number.isInteger(maxSolutions) ||
    maxSolutions < 1 ||
    !Number.isInteger(nodeLimit) ||
    nodeLimit < 1
  ) {
    return invalidResult;
  }

  // Проверка на валидни индекси.
  for (const piece of level.pieces) {
    if (
      !Array.isArray(piece.holeIndices) ||
      piece.holeIndices.length === 0 ||
      piece.holeIndices.some(
        (index) =>
          !Number.isInteger(index) ||
          index < 0 ||
          index >= boardSize
      )
    ) {
      return invalidResult;
    }
  }

  const allIndices = level.pieces.flatMap(
    (piece) => piece.holeIndices
  );

  // Всички отвори трябва да са използвани точно по веднъж.
  if (
    allIndices.length !== boardSize ||
    new Set(allIndices).size !== boardSize
  ) {
    return invalidResult;
  }

  const boardCoordinates: Cell[] = BOARD_HOLES.map((hole) => ({
    x: Math.round(hole.x / GAP),
    y: Math.round(hole.y / GAP),
  }));

  const boardLookup = new Map<string, number>();

  boardCoordinates.forEach((cell, index) => {
    boardLookup.set(`${cell.x},${cell.y}`, index);
  });

  const groups = createShapeGroups(level);

  const placementsByHole: Placement[][] = Array.from(
    { length: boardSize },
    () => []
  );

  groups.forEach((group, groupIndex) => {
    const placements = createPlacements(
      group,
      groupIndex,
      boardLookup,
      boardCoordinates
    );

    for (const placement of placements) {
      for (const index of placement.holeIndices) {
        placementsByHole[index].push(placement);
      }
    }
  });

  const fullBoardMask = (1n << BigInt(boardSize)) - 1n;

  const remaining = groups.map((group) => group.count);

  const cache = new Map<string, bigint>();

  let nodesVisited = 0;
  let stopped = false;

  let reason: SolverResult["reason"] = "completed";

  const solutionLimit = BigInt(maxSolutions);

  let firstSolution: SolverPlacement[] | null = null;
  const currentPlacements: SolverPlacement[] = [];

  const countSolutions = (occupiedMask: bigint): bigint => {
    if (stopped) return 0n;

    if (occupiedMask === fullBoardMask) {
      const isComplete = remaining.every(
        (count) => count === 0
      );

      if (isComplete && firstSolution === null) {
        firstSolution = [...currentPlacements].map(
          (placement) => ({
            pieceId: placement.pieceId,
            holeIndices: [...placement.holeIndices],
          })
        );
      }

      return isComplete ? 1n : 0n;
    }

    if (nodesVisited >= nodeLimit) {
      stopped = true;
      reason = "node-limit";
      return 0n;
    }

    nodesVisited++;

    const cacheKey = `${occupiedMask}:${remaining.join(",")}`;

    const cached = cache.get(cacheKey);

    if (cached !== undefined) {
      return cached;
    }

    // Намираме първата незаета дупка.
    let firstEmpty = -1;

    for (let i = 0; i < boardSize; i++) {
      const bit = 1n << BigInt(i);

      if ((occupiedMask & bit) === 0n) {
        firstEmpty = i;
        break;
      }
    }

    if (firstEmpty === -1) return 0n;

    let total = 0n;

    for (const placement of placementsByHole[firstEmpty]) {
      const groupIndex = placement.groupIndex;

      // Няма останала фигура от този тип.
      if (remaining[groupIndex] <= 0) continue;

      // Не допускаме застъпване.
      if ((occupiedMask & placement.mask) !== 0n) continue;

      const pieceIndex =
        groups[groupIndex].count - remaining[groupIndex];

      const pieceId =
        groups[groupIndex].pieceIds[pieceIndex];

      remaining[groupIndex]--;

      currentPlacements.push({
        pieceId,
        holeIndices: placement.holeIndices,
      });

      const result = countSolutions(
        occupiedMask | placement.mask
      );

      currentPlacements.pop();
      remaining[groupIndex]++;

      total += result;

      if (stopped) return 0n;

      // Достигнат е лимитът за решения.
      if (total >= solutionLimit) {
        stopped = true;
        reason = "solution-limit";
        return solutionLimit;
      }
    }

    cache.set(cacheKey, total);

    return total;
  };

  const solutionCount = countSolutions(0n);

  return {
    solutionCount: Number(solutionCount),
    solution: firstSolution,
    complete: !stopped,
    stopped,
    nodesVisited,
    reason,
  };
};

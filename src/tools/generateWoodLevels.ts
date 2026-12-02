



import fs from "fs";
import path from "path";

import { BOARD_HOLES } from "../data/woodBoard";
import type {
  WoodDifficulty,
  WoodLevel,
  WoodPiece,
} from "../data/woodLevels";

import { solveWoodLevel } from "../data/woodSolver";
import type { WoodColor } from "../theme/woodColors";

// ======================================================
// SETTINGS
// ======================================================

const TOTAL_LEVELS = 1000;
const LEVELS_PER_DIFFICULTY = 200;

const MAX_GENERATION_ATTEMPTS = 100_000;
const MAX_SOLUTIONS = 401;
const NODE_LIMIT = 200_000;

const GAP = 110;

const OUTPUT_FILE = path.resolve(
  process.cwd(),
  "src/data/generatedLevels1000.ts"
);

const COLORS: WoodColor[] = [
  "oak",
  "honey",
  "walnut",
  "mahogany",
  "ebony",
  "chestnut",
  "redOak",
  "cherry",
  "smokedOak",
  "darkWalnut",
];

type GeneratedPiece = {
  holeIndices: number[];
};

type DifficultyConfig = {
  difficulty: WoodDifficulty;
  minPieces: number;
  maxPieces: number;
  minSize: number;
  maxSize: number;
  minSolutions: number;
  maxSolutions: number;
};

// ======================================================
// DIFFICULTY CONFIG
// ======================================================


// const getDifficultyConfig = (
//   levelId: number
// ): DifficultyConfig => {
//   if (levelId <= 20) {
//     return {
//       difficulty: "VERY EASY",
//       minPieces: 7,
//       maxPieces: 10,
//       minSize: 3,
//       maxSize: 6,
//       minSolutions: 401,
//       maxSolutions: Infinity,
//     };
//   }

//   if (levelId <= 40) {
//     return {
//       difficulty: "EASY",
//       minPieces: 7,
//       maxPieces: 10,
//       minSize: 3,
//       maxSize: 6,
//       minSolutions: 150,
//       maxSolutions: 400,
//     };
//   }

//   if (levelId <= 60) {
//     return {
//       difficulty: "MEDIUM",
//       minPieces: 7,
//       maxPieces: 9,
//       minSize: 4,
//       maxSize: 6,
//       minSolutions: 70,
//       maxSolutions: 149,
//     };
//   }

//   if (levelId <= 80) {
//     return {
//       difficulty: "HARD",
//       minPieces: 7,
//       maxPieces: 9,
//       minSize: 4,
//       maxSize: 6,
//       minSolutions: 10,
//       maxSolutions: 69,
//     };
//   }

//   return {
//     difficulty: "EXTREME",
//     minPieces: 7,
//     maxPieces: 8,
//     minSize: 5,
//     maxSize: 6,
//     minSolutions: 1,
//     maxSolutions: 9,
//   };
// };


const getDifficultyConfig = (
  levelId: number
): DifficultyConfig => {
  if (levelId <= 200) {
    return {
      difficulty: "VERY EASY",
      minPieces: 7,
      maxPieces: 10,
      minSize: 3,
      maxSize: 6,
      minSolutions: 401,
      maxSolutions: Infinity,
    };
  }

  if (levelId <= 400) {
    return {
      difficulty: "EASY",
      minPieces: 7,
      maxPieces: 10,
      minSize: 3,
      maxSize: 6,
      minSolutions: 100,
      maxSolutions: 400,
    };
  }

  if (levelId <= 600) {
    return {
      difficulty: "MEDIUM",
      minPieces: 7,
      maxPieces: 9,
      minSize: 4,
      maxSize: 6,
      minSolutions: 20,
      maxSolutions: 99,
    };
  }

  if (levelId <= 800) {
    return {
      difficulty: "HARD",
      minPieces: 7,
      maxPieces: 9,
      minSize: 4,
      maxSize: 6,
      minSolutions: 5,
      maxSolutions: 19,
    };
  }

  return {
    difficulty: "EXTREME",
    minPieces: 7,
    maxPieces: 8,
    minSize: 5,
    maxSize: 6,
    minSolutions: 1,
    maxSolutions: 4,
  };
};


// ======================================================
// HELPERS
// ======================================================

const shuffle = <T,>(array: T[]): T[] => {
  const result = [...array];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [result[i], result[j]] = [
      result[j],
      result[i],
    ];
  }

  return result;
};

const getCellCoordinates = (index: number) => ({
  x: Math.round(BOARD_HOLES[index].x / GAP),
  y: Math.round(BOARD_HOLES[index].y / GAP),
});

const cellKey = (x: number, y: number) =>
  `${x},${y}`;

// ======================================================
// BOARD NEIGHBORS
// ======================================================

const boardLookup = new Map<string, number>();

BOARD_HOLES.forEach((_, index) => {
  const { x, y } = getCellCoordinates(index);
  boardLookup.set(cellKey(x, y), index);
});

const NEIGHBORS: number[][] = BOARD_HOLES.map(
  (_, index) => {
    const { x, y } = getCellCoordinates(index);

    const directions = [
      [0, -1],
      [0, 1],
      [-1, 0],
      [1, 0],
    ];

    const result: number[] = [];

    for (const [dx, dy] of directions) {
      const neighbor = boardLookup.get(
        cellKey(x + dx, y + dy)
      );

      if (neighbor !== undefined) {
        result.push(neighbor);
      }
    }

    return result;
  }
);

// ======================================================
// SHAPE ROTATION / CANONICAL KEY
// ======================================================

type Point = {
  x: number;
  y: number;
};

const normalizePoints = (points: Point[]): Point[] => {
  const minX = Math.min(...points.map((p) => p.x));
  const minY = Math.min(...points.map((p) => p.y));

  return points
    .map((p) => ({
      x: p.x - minX,
      y: p.y - minY,
    }))
    .sort((a, b) => a.y - b.y || a.x - b.x);
};

const rotatePoints = (points: Point[]): Point[] =>
  normalizePoints(
    points.map((p) => ({
      x: -p.y,
      y: p.x,
    }))
  );

const getPointsKey = (points: Point[]) =>
  points
    .map((p) => `${p.x},${p.y}`)
    .join("|");

// Еднакви са и фигурите, които съвпадат след завъртане.
const getCanonicalShapeKey = (
  holeIndices: number[]
): string => {
  let current = normalizePoints(
    holeIndices.map(getCellCoordinates)
  );

  const keys: string[] = [];

  for (let i = 0; i < 4; i++) {
    keys.push(getPointsKey(current));
    current = rotatePoints(current);
  }

  return keys.sort()[0];
};

// ======================================================
// GENERATE ONE CONNECTED PIECE
// ======================================================

const generatePiece = (
  start: number,
  size: number,
  occupied: Set<number>
): GeneratedPiece | null => {
  const indices = [start];
  const localOccupied = new Set(occupied);

  localOccupied.add(start);

  while (indices.length < size) {
    const candidates = new Set<number>();

    for (const index of indices) {
      for (const neighbor of NEIGHBORS[index]) {
        if (!localOccupied.has(neighbor)) {
          candidates.add(neighbor);
        }
      }
    }

    if (candidates.size === 0) {
      return null;
    }

    const selected = shuffle([...candidates])[0];

    indices.push(selected);
    localOccupied.add(selected);
  }

  return {
    holeIndices: indices,
  };
};

// ======================================================
// GENERATE PARTITION — DUVORO APPROACH
// ======================================================

const createPartition = (
  config: DifficultyConfig
): GeneratedPiece[] | null => {
  const totalHoles = BOARD_HOLES.length;

  const targetPieces =
    Math.floor(
      Math.random() *
      (config.maxPieces - config.minPieces + 1)
    ) + config.minPieces;

  const sizes: number[] = [];
  let remaining = totalHoles;

  // Разпределяме 40-те топчета между фигурите.
  for (let i = 0; i < targetPieces; i++) {
    const piecesLeft = targetPieces - i;

    const minAllowed = Math.max(
      config.minSize,
      remaining - (piecesLeft - 1) * config.maxSize
    );

    const maxAllowed = Math.min(
      config.maxSize,
      remaining - (piecesLeft - 1) * config.minSize
    );

    if (minAllowed > maxAllowed) {
      return null;
    }

    const size =
      Math.floor(
        Math.random() * (maxAllowed - minAllowed + 1)
      ) + minAllowed;

    sizes.push(size);
    remaining -= size;
  }

  if (remaining !== 0) {
    return null;
  }

  // Първо поставяме по-големите фигури.
  sizes.sort((a, b) => b - a);

  const occupied = new Set<number>();
  const pieces: GeneratedPiece[] = [];

  for (const size of sizes) {
    const freeHoles = BOARD_HOLES
      .map((_, index) => index)
      .filter((index) => !occupied.has(index));

    let generated: GeneratedPiece | null = null;

    // Пробваме различни начални дупки.
    for (const start of shuffle(freeHoles)) {
      const candidate = generatePiece(
        start,
        size,
        occupied
      );

      if (!candidate) {
        continue;
      }

      // Еднакви фигури са разрешени.
      // Всяка фигура остава отделен елемент със собствен ID и цвят.
      generated = candidate;
      break;
    }

    if (!generated) {
      return null;
    }

    pieces.push(generated);

    for (const index of generated.holeIndices) {
      occupied.add(index);
    }
  }

  if (occupied.size !== totalHoles) {
    return null;
  }

  return pieces;
};

// ======================================================
// VALIDATE PARTITION
// ======================================================

const validatePartition = (
  pieces: GeneratedPiece[],
  config: DifficultyConfig
): boolean => {
  const occupied = new Set<number>();

  for (const piece of pieces) {
    const size = piece.holeIndices.length;

    if (
      size < config.minSize ||
      size > config.maxSize
    ) {
      return false;
    }

    // Не проверяваме уникалност на формата:
    // еднакви фигури с различни цветове са позволени.

    for (const index of piece.holeIndices) {
      if (
        index < 0 ||
        index >= BOARD_HOLES.length ||
        occupied.has(index)
      ) {
        return false;
      }

      occupied.add(index);
    }

    // Проверка за свързаност.
    const visited = new Set<number>();
    const queue = [piece.holeIndices[0]];

    while (queue.length > 0) {
      const current = queue.shift()!;

      if (visited.has(current)) {
        continue;
      }

      visited.add(current);

      for (const neighbor of NEIGHBORS[current]) {
        if (
          piece.holeIndices.includes(neighbor) &&
          !visited.has(neighbor)
        ) {
          queue.push(neighbor);
        }
      }
    }

    if (visited.size !== size) {
      return false;
    }
  }

  return occupied.size === BOARD_HOLES.length;
};

// ======================================================
// CREATE WOOD LEVEL
// ======================================================


const createWoodLevel = (
  levelId: number,
  generated: GeneratedPiece[]
): WoodLevel => {
  const usedColorsByShape = new Map<string, Set<WoodColor>>();

  const pieces: WoodPiece[] = shuffle(generated).map(
    (piece, index) => {
      const shapeKey = getCanonicalShapeKey(piece.holeIndices);

      const usedColors =
        usedColorsByShape.get(shapeKey) ?? new Set<WoodColor>();

      // Започваме от поредния цвят в палитрата.
      // Ако същата форма вече го използва, търсим следващия.
      let colorIndex = index % COLORS.length;

      while (
        usedColors.size < COLORS.length &&
        usedColors.has(COLORS[colorIndex])
      ) {
        colorIndex = (colorIndex + 1) % COLORS.length;
      }

      const color = COLORS[colorIndex];

      usedColors.add(color);
      usedColorsByShape.set(shapeKey, usedColors);

      return {
        id: index + 1,
        color,
        holeIndices: [...piece.holeIndices].sort(
          (a, b) => a - b
        ),
      };
    }
  );

  return {
    id: levelId,
    pieces,
    difficulty: null,
    solutionCount: null,
    hintPieceIds: [],
    solution: null,
  };
};


// ======================================================
// DIFFICULTY MATCH
// ======================================================

const matchesDifficulty = (
  solutionCount: number,
  complete: boolean,
  config: DifficultyConfig
): boolean => {
  // При достигане на лимита знаем, че има поне 401 решения.
  if (config.difficulty === "VERY EASY") {
    return solutionCount >= config.minSolutions;
  }

  // За останалите трудности резултатът трябва да е окончателен.
  if (!complete) {
    return false;
  }

  return (
    solutionCount >= config.minSolutions &&
    solutionCount <= config.maxSolutions
  );
};

// ======================================================
// HINTS
// ======================================================

// const getHintCount = (levelId: number): number => {
//   if (levelId <= 20) return 0;
//   if (levelId <= 50) return 3;
//   if (levelId <= 80) return 4;
//   return 5;
// };


const getHintCount = (levelId: number): number => {
  if (levelId <= 20) return 1;
  if (levelId <= 100) return 2;
  if (levelId <= 400) return 3;
  if (levelId <= 500) return 4;
  if (levelId <= 700) return 5;
  return 6;
};

const getHintPieceIds = (
  pieces: WoodPiece[],
  levelId: number
): number[] => {
  const count = getHintCount(levelId);

  return shuffle(pieces)
    .slice(0, count)
    .map((piece) => piece.id);
};

// ======================================================
// GENERATE ONE LEVEL
// ======================================================


const generateLevel = (
  levelId: number,
  usedLevelKeys: Set<string>
): WoodLevel => {
  const config = getDifficultyConfig(levelId);

  console.log(
    `\nGenerating level ${levelId} (${config.difficulty})...`
  );

  const stats = {
    partitionFailed: 0,
    validationFailed: 0,
    duplicateLevel: 0,
    solverCompleted: 0,
    solverIncomplete: 0,
    belowMinSolutions: 0,
    aboveMaxSolutions: 0,
    accepted: 0,
    solverReasons: {} as Record<string, number>,
  };

  for (
    let attempt = 1;
    attempt <= MAX_GENERATION_ATTEMPTS;
    attempt++
  ) {
    const generated = createPartition(config);

    if (!generated) {
      stats.partitionFailed++;
      continue;
    }

    if (!validatePartition(generated, config)) {
      stats.validationFailed++;
      continue;
    }

    const level = createWoodLevel(levelId, generated);

    const levelKey = level.pieces
      .map((piece) =>
        getCanonicalShapeKey(piece.holeIndices)
      )
      .sort()
      .join("::");

    if (usedLevelKeys.has(levelKey)) {
      stats.duplicateLevel++;
      continue;
    }

    const result = solveWoodLevel(
      level,
      MAX_SOLUTIONS,
      NODE_LIMIT
    );

    stats.solverReasons[result.reason] =
      (stats.solverReasons[result.reason] ?? 0) + 1;

      if (result.complete) {
        stats.solverCompleted++;
      } else {
        stats.solverIncomplete++;
      }
      
      // VERY EASY приема 401+ решения,
      // дори когато solver-ът е спрял на лимита.
      if (
        config.difficulty === "VERY EASY" &&
        result.solutionCount >= config.minSolutions
      ) {
        // Приемаме нивото.
      } else {
        // За останалите трудности искаме окончателен резултат.
        if (!result.complete) {
          continue;
        }
      
        if (result.solutionCount < config.minSolutions) {
          stats.belowMinSolutions++;
          continue;
        }
      
        if (result.solutionCount > config.maxSolutions) {
          stats.aboveMaxSolutions++;
          continue;
        }
      }

      if (!result.solution) {
        continue;
      }

   

    level.difficulty = config.difficulty;
level.solutionCount = result.solutionCount;
level.solution = result.solution;

level.hintPieceIds = getHintPieceIds(
  level.pieces,
  levelId
);

    usedLevelKeys.add(levelKey);
    stats.accepted++;

    console.log(
      `✓ Level ${levelId}: ${config.difficulty} | ` +
      `${result.solutionCount} solutions | ` +
      `${level.pieces.length} pieces | ` +
      `attempt ${attempt}`
    );

    return level;
  }

  console.log(`\n========== LEVEL ${levelId} DIAGNOSTICS ==========`);
  console.log(stats);
  console.log("===============================================\n");

  throw new Error(
    `Could not generate level ${levelId} (${config.difficulty}) ` +
    `after ${MAX_GENERATION_ATTEMPTS} attempts.`
  );
};


// ======================================================
// GENERATE ALL LEVELS
// ======================================================

const generateAllLevels = (): WoodLevel[] => {
  const levels: WoodLevel[] = [];
  const usedLevelKeys = new Set<string>();

  const counts: Record<WoodDifficulty, number> = {
    "VERY EASY": 0,
    EASY: 0,
    MEDIUM: 0,
    HARD: 0,
    EXTREME: 0,
  };

  console.log("");
  console.log("========== WOODORO GENERATOR ==========");
  console.log(`TARGET LEVELS: ${TOTAL_LEVELS}`);
  console.log(`LEVELS PER DIFFICULTY: ${LEVELS_PER_DIFFICULTY}`);
  console.log("ROTATION: ENABLED");
  console.log("PIECE SIZE: 3-6");
  console.log("DUPLICATE SHAPES: ALLOWED");
  console.log("");

  const startTime = Date.now();

  for (let levelId = 1; levelId <= TOTAL_LEVELS; levelId++) {
    const level = generateLevel(levelId, usedLevelKeys);

    levels.push(level);

    if (level.difficulty) {
      counts[level.difficulty]++;
    }

    if (levelId % 50 === 0 || levelId === TOTAL_LEVELS) {
      console.log(
        `Generated ${levelId}/${TOTAL_LEVELS}`,
        counts
      );
    }
  }

  // Проверяваме разпределението.
  for (const difficulty of Object.keys(counts) as WoodDifficulty[]) {
    if (counts[difficulty] !== LEVELS_PER_DIFFICULTY) {
      throw new Error(
        `Expected ${LEVELS_PER_DIFFICULTY} ${difficulty} levels, ` +
        `got ${counts[difficulty]}.`
      );
    }
  }

  const fileContent =
    `import type { WoodLevel } from "./woodLevels";

export const woodLevels: WoodLevel[] = ${JSON.stringify(
      levels,
      null,
      2
    )};
`;

  fs.writeFileSync(
    OUTPUT_FILE,
    fileContent,
    "utf8"
  );

  const elapsed = (
    (Date.now() - startTime) /
    1000
  ).toFixed(1);

  console.log("");
  console.log("========== RESULT ==========");
  console.log(`Total levels: ${levels.length}`);
  console.log(`VERY EASY: ${counts["VERY EASY"]}`);
  console.log(`EASY:      ${counts.EASY}`);
  console.log(`MEDIUM:    ${counts.MEDIUM}`);
  console.log(`HARD:      ${counts.HARD}`);
  console.log(`EXTREME:   ${counts.EXTREME}`);
  console.log(`Generated in ${elapsed} seconds.`);
  console.log("Generated file:");
  console.log(OUTPUT_FILE);
  console.log("============================");

  return levels;
};

// ======================================================
// RUN
// ======================================================

generateAllLevels();

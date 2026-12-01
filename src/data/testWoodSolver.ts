import { analyzeRemainingMoves, analyzeWoodLevel } from "../tools/woodlevelAnalyzer";
import { BOARD_HOLES } from "./woodBoard";
import { woodLevels } from "./woodLevels";
import { solveWoodLevel } from "./woodSolver";

const level = woodLevels[0];

console.log("========== WOODORO SOLVER TEST ==========");

console.log("LEVEL:", level.id);
console.log("BOARD HOLES:", BOARD_HOLES.length);
console.log("PIECES:", level.pieces.length);

const totalBeads = level.pieces.reduce(
  (total, piece) => total + piece.holeIndices.length,
  0
);

console.log("TOTAL BEADS:", totalBeads);

if (totalBeads !== BOARD_HOLES.length) {
  throw new Error("Невалидно ниво: броят на топчетата не е 40.");
}

// Проверяваме решението.
// Лимитът е 10 000 решения и 10 милиона състояния.
const result = solveWoodLevel(level, 10000, 10000000);

console.log("========== SOLVER RESULT ==========");

console.log("SOLUTIONS:", result.solutionCount);
console.log("COMPLETE:", result.complete);
console.log("STOPPED:", result.stopped);
console.log("REASON:", result.reason);
console.log("NODES VISITED:", result.nodesVisited);

if (!result.complete) {
  console.warn(
    "Резултатът не е окончателен. Достигнат е лимит:",
    result.reason
  );
} else if (result.solutionCount === 0) {
  console.log("LEVEL STATUS: INVALID");
} else {
  let difficulty: string;

  if (result.solutionCount > 400) {
    difficulty = "VERY EASY";
  } else if (result.solutionCount >= 150) {
    difficulty = "EASY";
  } else if (result.solutionCount >= 70) {
    difficulty = "MEDIUM";
  } else if (result.solutionCount >= 10) {
    difficulty = "HARD";
  } else {
    difficulty = "EXTREME";
  }

  console.log("DIFFICULTY:", difficulty);
}

console.log("========== TEST FINISHED ==========");



console.log("========== ANALYZER TEST ==========");

console.log(
  "LEVEL ANALYSIS:",
  analyzeWoodLevel(level, 10000, 10000000)
);

console.log(
  "INITIAL MOVES:",
  analyzeRemainingMoves(level, [])
);

console.log(
  "AFTER PIECE 1:",
  analyzeRemainingMoves(level, [1])
);

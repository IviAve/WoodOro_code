



import fs from "fs";
import path from "path";

import type { Difficulty, Level } from "../data/levels";
import { generateLevels as createLevels } from "./levelGenerator";

const LEVEL_COUNT = 500;

const OUTPUT_FILE = path.resolve(
  process.cwd(),
  "src/data/generatedLevels.ts"
);

type GeneratedLevel = Level & {
  originalId: number;
};

console.log("");
console.log("======================================");
console.log("        WoodORO LEVEL GENERATOR");
console.log("======================================");
console.log("");

console.log(
  `Generating ${LEVEL_COUNT} levels...`
);

console.log("");

const startTime = Date.now();

/*
 * Генерираме нивата.
 *
 * levelGenerator вече:
 *
 * - генерира фигурите
 * - анализира решенията
 * - определя трудността
 * - приема само нива,
 *   които отговарят на желаната трудност
 */
const generated =
  createLevels(LEVEL_COUNT);

/*
 * Проверяваме генерираните нива.
 */
const analyzed: GeneratedLevel[] = [];

for (
  let index = 0;
  index < generated.length;
  index++
) {
  const level =
    generated[index];

  /*
   * Проверяваме общия брой клетки.
   */
  const totalCells =
    level.pieces.reduce(
      (total, piece) =>
        total +
        piece.shape.reduce(
          (sum, row) =>
            sum +
            row.reduce(
              (rowSum, cell) =>
                rowSum + cell,
              0
            ),
          0
        ),
      0
    );

  /*
   * Всяко ниво трябва да покрива
   * точно 6 × 7 = 42 клетки.
   */
  if (totalCells !== 42) {
    throw new Error(
      `Level ${level.id} has ${totalCells}/42 cells.`
    );
  }

  /*
   * Вече НЕ изчисляваме трудността тук.
   *
   * Тя идва директно от levelGenerator.
   */
  analyzed.push({
    ...level,
    originalId: level.id,
  });

  const solutionDisplay =
    level.solutionCount >= 1000
      ? "1000+"
      : String(
          level.solutionCount
        );

  console.log(
    `Generated ${index + 1}/${LEVEL_COUNT} → ` +
      `${level.pieces.length} pieces, ` +
      `${totalCells}/42 cells, ` +
      `solutions: ${solutionDisplay}, ` +
      `difficulty: ${level.difficulty}`
  );
}

/*
 * Сортиране:
 *
 * Повече решения = по-лесно.
 *
 * При еднакъв брой решения:
 * повече фигури = по-лесно.
 *
 * При пълно равенство:
 * запазваме оригиналния ред.
 */
analyzed.sort(
  (a, b) => {
    if (
      b.solutionCount !==
      a.solutionCount
    ) {
      return (
        b.solutionCount -
        a.solutionCount
      );
    }

    if (
      a.pieces.length !==
      b.pieces.length
    ) {
      return (
        b.pieces.length -
        a.pieces.length
      );
    }

    return (
      a.originalId -
      b.originalId
    );
  }
);

/*
 * Преномерираме нивата след сортирането.
 */
const finalLevels: Level[] =
  analyzed.map(
    (level, index) => ({
      id: index + 1,

      pieces:
        level.pieces.map(
          (
            piece,
            pieceIndex
          ) => ({
            ...piece,

            id:
              `level-${index + 1}-piece-${pieceIndex + 1}`,
          })
        ),

      difficulty:
        level.difficulty,

      solutionCount:
        level.solutionCount,
    })
  );

/*
 * Създаваме TypeScript файла.
 */
const fileContent =
`import type { Level } from "./levels";

export const levels: Level[] = ${JSON.stringify(
  finalLevels,
  null,
  2
)};
`;

/*
 * Записваме готовите 500 нива.
 */
fs.writeFileSync(
  OUTPUT_FILE,
  fileContent,
  "utf8"
);

/*
 * Статистика.
 */
const difficultyCounts: Record<Difficulty, number> = {
  "VERY EASY": 0,
  EASY: 0,
  MEDIUM: 0,
  HARD: 0,
  EXTREME: 0,
  INVALID: 0,
};

for (
  const level of finalLevels
) {
  difficultyCounts[
    level.difficulty
  ]++;
}

const elapsed =
  (
    (Date.now() - startTime) /
    1000
  ).toFixed(1);

/*
 * Резултат.
 */
console.log("");

console.log(
  "======================================"
);

console.log(
  "              RESULT"
);

console.log(
  "======================================"
);

console.log("");

console.log(
  `Total levels: ${finalLevels.length}`
);

console.log("");

console.log(
  `VERY EASY: ${difficultyCounts["VERY EASY"]}`
);

console.log(
  `EASY:      ${difficultyCounts["EASY"]}`
);

console.log(
  `MEDIUM:    ${difficultyCounts["MEDIUM"]}`
);

console.log(
  `HARD:      ${difficultyCounts["HARD"]}`
);

console.log(
  `EXTREME:   ${difficultyCounts["EXTREME"]}`
);

console.log("");

console.log(
  "First 20 levels after sorting:"
);

console.log("");

for (
  let i = 0;
  i <
  Math.min(
    20,
    finalLevels.length
  );
  i++
) {
  const level =
    finalLevels[i];

  const solutionDisplay =
    level.solutionCount >= 1000
      ? "1000+"
      : String(
          level.solutionCount
        );

  console.log(
    `Level ${level.id}: ` +
      `${level.pieces.length} pieces, ` +
      `${solutionDisplay} solutions, ` +
      `${level.difficulty}`
  );
}

console.log("");

console.log(
  `Generated in ${elapsed} seconds.`
);

console.log("");

console.log(
  "Generated file:"
);

console.log(
  OUTPUT_FILE
);

console.log("");

console.log(
  "======================================"
);

console.log(
  "             COMPLETE"
);

console.log(
  "======================================"
);

console.log("");
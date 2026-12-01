
export type Piece = {
  id: string;
  color: string;
  shape: number[][];
};

export type Difficulty =
  | "VERY EASY"
  | "EASY"
  | "MEDIUM"
  | "HARD"
  | "EXTREME"
  | "INVALID";

export type Level = {
  id: number;
  pieces: Piece[];
  difficulty: Difficulty;
  solutionCount: number;
};

export const getDifficulty = (solutionCount: number): Difficulty => {
  if (solutionCount === 0) return "INVALID";
  if (solutionCount > 400) return "VERY EASY";
  if (solutionCount >= 150) return "EASY";
  if (solutionCount >= 70) return "MEDIUM";
  if (solutionCount >= 10) return "HARD";
  return "EXTREME";
};

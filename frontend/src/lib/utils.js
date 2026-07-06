import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const getDifficultyClass = (difficulty) => {
  if (difficulty === "Easy")
    return "bg-chart-1/15 text-chart-1 border-chart-1/30";
  if (difficulty === "Medium")
    return "bg-yellow-500/15 text-yellow-500 border-yellow-500/30";
  return "bg-destructive/15 text-destructive border-destructive/30";
};

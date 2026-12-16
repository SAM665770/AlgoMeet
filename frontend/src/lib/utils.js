import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// ? problems say "Easy", sessions store "easy": compare case-insensitively
export const getDifficultyClass = (difficulty) => {
  const level = difficulty?.toLowerCase();
  if (level === "easy")
    return "bg-chart-1/15 text-chart-1 border-chart-1/30";
  if (level === "medium")
    return "bg-yellow-500/15 text-yellow-500 border-yellow-500/30";
  return "bg-destructive/15 text-destructive border-destructive/30";
};

export const capitalize = (text = "") =>
  text.charAt(0).toUpperCase() + text.slice(1);

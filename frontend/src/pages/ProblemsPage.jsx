import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { PROBLEMS } from "../data/problems";
import { CircleCheckIcon, CircleDashedIcon, SearchIcon, ShuffleIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getDifficultyClass } from "@/lib/utils";
import { useProblemProgress } from "@/hooks/useSessions";

const display = { fontFamily: "'Space Grotesk', sans-serif" };
const DIFFICULTIES = ["All", "Easy", "Medium", "Hard"];
const ORDER = { Easy: 0, Medium: 1, Hard: 2 };
const STATUSES = { all: "All statuses", solved: "Solved", attempted: "Attempted", todo: "Todo" };
const BAR_COLORS = { Easy: "bg-chart-1", Medium: "bg-yellow-500", Hard: "bg-destructive" };
const ROW_GRID = "grid grid-cols-[1.25rem_1fr_auto] sm:grid-cols-[1.25rem_1fr_12rem_5.5rem] gap-3 px-4";

// ? Easy → Medium → Hard; the sort is stable, so each group keeps catalog order.
// ? The number is the position in this list, like a problem number on LeetCode.
const problems = Object.values(PROBLEMS)
  .sort((a, b) => ORDER[a.difficulty] - ORDER[b.difficulty])
  .map((p, i) => ({ ...p, number: i + 1 }));

const statusOf = (entry) =>
  entry?.solved ? "solved" : entry?.attempts > 0 ? "attempted" : "todo";

function ProblemsPage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [difficulty, setDifficulty] = useState("All");
  const [status, setStatus] = useState("all");
  const { data: progress = {} } = useProblemProgress();

  const search = query.trim().toLowerCase();
  const shown = problems.filter(
    (p) =>
      (difficulty === "All" || p.difficulty === difficulty) &&
      (status === "all" || statusOf(progress[p.id]) === status) &&
      (!search ||
        p.title.toLowerCase().includes(search) ||
        p.category.toLowerCase().includes(search)),
  );

  const solvedCount = problems.filter((p) => progress[p.id]?.solved).length;
  const byDifficulty = ["Easy", "Medium", "Hard"].map((level) => {
    const all = problems.filter((p) => p.difficulty === level);
    return {
      level,
      total: all.length,
      solved: all.filter((p) => progress[p.id]?.solved).length,
    };
  });

  // ? like LeetCode's "Pick one": a random unsolved problem from the current list
  const pickRandom = () => {
    const unsolved = shown.filter((p) => !progress[p.id]?.solved);
    const pool = unsolved.length ? unsolved : shown;
    if (!pool.length) return;
    navigate(`/problem/${pool[Math.floor(Math.random() * pool.length)].id}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="max-w-5xl mx-auto px-4 py-10">
        {/* HEADER */}
        <div className="mb-6">
          <h1 style={display} className="text-3xl font-bold mb-1 text-foreground">
            Practice Problems
          </h1>
          <p className="text-muted-foreground">
            Sharpen your coding skills with these curated problems
          </p>
        </div>

        {/* PROGRESS */}
        <Card className="mb-6 bg-card border-border">
          <CardContent className="flex flex-col sm:flex-row sm:items-center gap-6">
            <div className="shrink-0">
              <p className="text-sm text-muted-foreground">Solved</p>
              <p style={display} className="text-3xl font-bold text-foreground">
                {solvedCount}
                <span className="text-lg text-muted-foreground font-medium">
                  {" "}/ {problems.length}
                </span>
              </p>
            </div>
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {byDifficulty.map(({ level, total, solved }) => (
                <div key={level}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-muted-foreground">{level}</span>
                    <span className="font-medium text-foreground">
                      {solved}/{total}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className={`h-full rounded-full ${BAR_COLORS[level]}`}
                      style={{ width: `${total ? (solved / total) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* SEARCH AND FILTERS */}
        <div className="flex flex-col md:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <SearchIcon className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by title or topic (e.g. two pointers, DP)"
              aria-label="Search problems"
              className="w-full h-9 rounded-md border border-input bg-transparent pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="flex gap-1">
              {DIFFICULTIES.map((d) => (
                <Button
                  key={d}
                  size="sm"
                  variant={difficulty === d ? "default" : "outline"}
                  onClick={() => setDifficulty(d)}
                >
                  {d}
                </Button>
              ))}
            </div>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger size="sm" className="w-36" aria-label="Filter by status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(STATUSES).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button size="sm" variant="outline" onClick={pickRandom} disabled={!shown.length}>
              <ShuffleIcon className="size-4" />
              Pick one
            </Button>
          </div>
        </div>

        {/* PROBLEMS LIST: one compact row per problem */}
        <Card className="bg-card border-border py-0 gap-0">
          <div
            className={`${ROW_GRID} py-2.5 border-b border-border text-xs font-medium uppercase tracking-wide text-muted-foreground`}
          >
            <span>
              <span className="sr-only">Status</span>
            </span>
            <span>Title</span>
            <span className="hidden sm:block">Topic</span>
            <span>Difficulty</span>
          </div>

          {shown.length === 0 && (
            <p className="text-muted-foreground text-center py-12">
              No problems match your filters.
            </p>
          )}

          {shown.map((problem) => {
            const rowStatus = statusOf(progress[problem.id]);
            return (
              <Link
                key={problem.id}
                to={`/problem/${problem.id}`}
                className={`${ROW_GRID} items-center py-2.5 odd:bg-muted/40 hover:bg-primary/10 transition-colors`}
              >
                <span className="flex" title={STATUSES[rowStatus]}>
                  {rowStatus === "solved" && (
                    <CircleCheckIcon className="size-4 text-chart-1" aria-label="Solved" />
                  )}
                  {rowStatus === "attempted" && (
                    <CircleDashedIcon className="size-4 text-yellow-500" aria-label="Attempted" />
                  )}
                </span>
                <span className="truncate font-medium text-foreground">
                  {problem.number}. {problem.title}
                </span>
                <span className="hidden sm:block truncate text-sm text-muted-foreground">
                  {problem.category}
                </span>
                <span>
                  <Badge variant="outline" className={getDifficultyClass(problem.difficulty)}>
                    {problem.difficulty}
                  </Badge>
                </span>
              </Link>
            );
          })}
        </Card>

        <p className="mt-3 text-sm text-muted-foreground">
          Showing {shown.length} of {problems.length}. A problem is marked solved when all its
          tests pass with Submit here.
        </p>
      </div>
    </div>
  );
}

export default ProblemsPage;

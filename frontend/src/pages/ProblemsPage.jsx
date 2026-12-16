import { useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { PROBLEMS } from "../data/problems";
import { ChevronRightIcon, Code2Icon, SearchIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getDifficultyClass } from "@/lib/utils";

const display = { fontFamily: "'Space Grotesk', sans-serif" };
const DIFFICULTIES = ["All", "Easy", "Medium", "Hard"];
const ORDER = { Easy: 0, Medium: 1, Hard: 2 };

// ? Easy → Medium → Hard; the sort is stable, so each group keeps catalog order
const problems = Object.values(PROBLEMS).sort(
  (a, b) => ORDER[a.difficulty] - ORDER[b.difficulty],
);

function ProblemsPage() {
  const [query, setQuery] = useState("");
  const [difficulty, setDifficulty] = useState("All");

  const search = query.trim().toLowerCase();
  const shown = problems.filter(
    (p) =>
      (difficulty === "All" || p.difficulty === difficulty) &&
      (!search ||
        p.title.toLowerCase().includes(search) ||
        p.category.toLowerCase().includes(search)),
  );

  const easyCount = problems.filter((p) => p.difficulty === "Easy").length;
  const mediumCount = problems.filter((p) => p.difficulty === "Medium").length;
  const hardCount = problems.filter((p) => p.difficulty === "Hard").length;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* HEADER */}
        <div className="mb-8">
          <h1
            style={display}
            className="text-4xl font-bold mb-2 text-foreground"
          >
            Practice Problems
          </h1>
          <p className="text-muted-foreground">
            Sharpen your coding skills with these curated problems
          </p>
        </div>

        {/* SEARCH AND FILTER */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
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
        </div>

        {/* PROBLEMS LIST */}
        <div className="flex flex-col justify-center gap-3">
          {shown.length === 0 && (
            <p className="text-muted-foreground text-center py-12">
              No problems match your search.
            </p>
          )}
          {shown.map((problem) => (
            <Link key={problem.id} to={`/problem/${problem.id}`}>
              <Card className="bg-card border-border hover:scale-[1.01] hover:border-primary/30 transition-all duration-200">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between gap-4">
                    {/* LEFT SIDE */}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="size-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                          <Code2Icon className="size-6 text-primary" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h2
                              style={display}
                              className="text-xl font-bold text-foreground"
                            >
                              {problem.title}
                            </h2>
                            <Badge
                              variant="outline"
                              className={getDifficultyClass(problem.difficulty)}
                            >
                              {problem.difficulty}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {problem.category}
                          </p>
                        </div>
                      </div>
                      <p className="text-muted-foreground line-clamp-2">
                        {problem.description.text}
                      </p>
                    </div>

                    {/* RIGHT SIDE */}
                    <div className="flex items-center gap-2 text-primary shrink-0">
                      <span className="font-medium">Solve</span>
                      <ChevronRightIcon className="size-5" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* STATS FOOTER */}
        <Card className="mt-12 bg-card border-border">
          <CardContent className="p-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-border">
              <div className="px-6 py-2">
                <p className="text-sm text-muted-foreground">Total Problems</p>
                <p
                  style={display}
                  className="text-3xl font-bold text-primary mt-1"
                >
                  {problems.length}
                </p>
              </div>
              <div className="px-6 py-2">
                <p className="text-sm text-muted-foreground">Easy</p>
                <p
                  style={display}
                  className="text-3xl font-bold text-chart-1 mt-1"
                >
                  {easyCount}
                </p>
              </div>
              <div className="px-6 py-2">
                <p className="text-sm text-muted-foreground">Medium</p>
                <p
                  style={display}
                  className="text-3xl font-bold text-yellow-500 mt-1"
                >
                  {mediumCount}
                </p>
              </div>
              <div className="px-6 py-2">
                <p className="text-sm text-muted-foreground">Hard</p>
                <p
                  style={display}
                  className="text-3xl font-bold text-destructive mt-1"
                >
                  {hardCount}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default ProblemsPage;

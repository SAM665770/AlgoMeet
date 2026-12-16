import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { PROBLEMS } from "../data/problems";
import { ChevronRightIcon, Code2Icon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getDifficultyClass } from "@/lib/utils";

const display = { fontFamily: "'Space Grotesk', sans-serif" };

function ProblemsPage() {
  const problems = Object.values(PROBLEMS);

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

        {/* PROBLEMS LIST */}
        <div className="flex flex-col justify-center gap-5">
          {problems.map((problem) => (
            <Link key={problem.id} to={`/problem/${problem.id}`}>
              <Card className="bg-card border-border hover:scale-[1.01] hover:border-primary/30 transition-all duration-200">
                <CardContent className="p-6">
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
                      <p className="text-muted-foreground">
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

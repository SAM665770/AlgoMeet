import { Link } from "react-router-dom";
import {
  ClockIcon,
  Code2Icon,
  FileTextIcon,
  LoaderIcon,
  TrophyIcon,
  UsersIcon,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { capitalize, getDifficultyClass } from "@/lib/utils";

const display = { fontFamily: "'Space Grotesk', sans-serif" };

function RecentSessions({ sessions, isLoading }) {
  return (
    <Card className="bg-card border-border mt-6">
      <CardContent className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-primary/10 rounded-lg">
            <ClockIcon className="size-5 text-primary" />
          </div>
          <h2 style={display} className="text-2xl font-bold text-foreground">
            Your Past Sessions
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {isLoading ? (
            <div className="col-span-full flex items-center justify-center py-16">
              <LoaderIcon className="size-10 animate-spin text-primary" />
            </div>
          ) : sessions.length > 0 ? (
            sessions.map((session) => (
              <div
                key={session._id}
                className="p-5 rounded-lg border border-border bg-background/50 hover:border-primary/40 transition-colors"
              >
                <div className="flex items-start gap-3 mb-4">
                  <div className="size-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Code2Icon className="size-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-foreground truncate mb-1">
                      {session.problemTitle}
                    </h3>
                    <Badge
                      variant="outline"
                      className={getDifficultyClass(session.difficulty)}
                    >
                      {capitalize(session.difficulty)}
                    </Badge>
                  </div>
                </div>

                <div className="space-y-2 text-sm text-muted-foreground mb-4">
                  <div className="flex items-center gap-2">
                    <ClockIcon className="size-4" />
                    {formatDistanceToNow(new Date(session.createdAt), {
                      addSuffix: true,
                    })}
                  </div>
                  <div className="flex items-center gap-2">
                    <UsersIcon className="size-4" />
                    {session.participant ? "2 participants" : "1 participant"}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-border">
                  <span className="text-xs text-muted-foreground">
                    {new Date(session.updatedAt).toLocaleDateString()}
                  </span>
                  <Button asChild size="sm" variant="outline" className="gap-1.5 text-foreground">
                    <Link to={`/session/${session._id}/report`}>
                      <FileTextIcon className="size-4" />
                      View report
                    </Link>
                  </Button>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <div className="size-16 mx-auto mb-4 bg-primary/10 rounded-2xl flex items-center justify-center">
                <TrophyIcon className="size-8 text-primary/60" />
              </div>
              <p className="font-semibold text-foreground mb-1">No sessions yet</p>
              <p className="text-sm text-muted-foreground">
                Your completed sessions will show up here.
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default RecentSessions;

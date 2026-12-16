import { Link } from "react-router-dom";
import {
  ArrowRightIcon,
  Code2Icon,
  CrownIcon,
  LoaderIcon,
  LockIcon,
  SparklesIcon,
  UsersIcon,
  ZapIcon,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { capitalize, getDifficultyClass } from "@/lib/utils";

const display = { fontFamily: "'Space Grotesk', sans-serif" };

function ActiveSessions({ sessions, isLoading, isUserInSession }) {
  return (
    <Card className="lg:col-span-2 bg-card border-border h-full">
      <CardContent className="p-6">
        {/* HEADER */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <ZapIcon className="size-5 text-primary" />
            </div>
            <h2 style={display} className="text-2xl font-bold text-foreground">
              Live Sessions
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="size-2 bg-chart-1 rounded-full" />
            <span className="text-sm font-medium text-chart-1">
              {sessions.length} active
            </span>
          </div>
        </div>

        {/* LIST */}
        <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <LoaderIcon className="size-10 animate-spin text-primary" />
            </div>
          ) : sessions.length > 0 ? (
            sessions.map((session) => {
              const mine = isUserInSession(session);
              const full = !!session.participant && !mine;

              return (
                <div
                  key={session._id}
                  className="flex items-center justify-between gap-4 p-4 rounded-lg border border-border bg-background/50 hover:border-primary/40 transition-colors"
                >
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="relative size-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <Code2Icon className="size-6 text-primary" />
                      <span className="absolute -top-1 -right-1 size-3 bg-chart-1 rounded-full border-2 border-card" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-foreground truncate">
                          {session.problemTitle}
                        </h3>
                        <Badge
                          variant="outline"
                          className={getDifficultyClass(session.difficulty)}
                        >
                          {capitalize(session.difficulty)}
                        </Badge>
                        {session.isPrivate && (
                          <LockIcon
                            className="size-3.5 text-muted-foreground shrink-0"
                            aria-label="Private: invite link only"
                          />
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <CrownIcon className="size-4" />
                          {session.host?.name}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <UsersIcon className="size-4" />
                          {session.participant ? "2/2" : "1/2"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {full ? (
                    <Button size="sm" variant="outline" disabled>
                      Full
                    </Button>
                  ) : (
                    <Button asChild size="sm" className="gap-2">
                      <Link to={`/session/${session._id}`}>
                        {mine ? "Rejoin" : "Join"}
                        <ArrowRightIcon className="size-4" />
                      </Link>
                    </Button>
                  )}
                </div>
              );
            })
          ) : (
            <div className="text-center py-16">
              <div className="size-16 mx-auto mb-4 bg-primary/10 rounded-2xl flex items-center justify-center">
                <SparklesIcon className="size-8 text-primary/60" />
              </div>
              <p className="font-semibold text-foreground mb-1">
                No active sessions
              </p>
              <p className="text-sm text-muted-foreground">
                Be the first to create one!
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default ActiveSessions;

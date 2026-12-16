import { TrophyIcon, UsersIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const display = { fontFamily: "'Space Grotesk', sans-serif" };

function StatsCards({ activeSessionsCount, recentSessionsCount }) {
  return (
    <div className="lg:col-span-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-6">
      <Card className="bg-card border-border hover:border-primary/40 transition-colors">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-primary/10 rounded-xl">
              <UsersIcon className="size-6 text-primary" />
            </div>
            <Badge
              variant="outline"
              className="bg-chart-1/15 text-chart-1 border-chart-1/30"
            >
              Live
            </Badge>
          </div>
          <p style={display} className="text-4xl font-bold text-foreground">
            {activeSessionsCount}
          </p>
          <p className="text-sm text-muted-foreground mt-1">Active Sessions</p>
        </CardContent>
      </Card>

      <Card className="bg-card border-border hover:border-primary/40 transition-colors">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-primary/10 rounded-xl">
              <TrophyIcon className="size-6 text-primary" />
            </div>
          </div>
          <p style={display} className="text-4xl font-bold text-foreground">
            {recentSessionsCount}
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            Your Completed Sessions
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default StatsCards;

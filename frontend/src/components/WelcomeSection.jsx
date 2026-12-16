import { useUser } from "@clerk/clerk-react";
import { ArrowRightIcon, ZapIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

const display = { fontFamily: "'Space Grotesk', sans-serif" };

function WelcomeSection({ onCreateSession }) {
  const { user } = useUser();

  return (
    <div className="max-w-7xl mx-auto px-6 pt-12 pb-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1
            style={display}
            className="text-4xl md:text-5xl font-bold tracking-tight text-foreground"
          >
            Welcome back,{" "}
            <span className="text-primary">{user?.firstName || "there"}</span>
          </h1>
          <p className="text-lg text-muted-foreground mt-2">
            Start a 1-on-1 session or join one that's live.
          </p>
        </div>

        <Button
          onClick={onCreateSession}
          className="group h-12 rounded-lg px-6 gap-2 text-base text-foreground"
        >
          <ZapIcon className="size-5" />
          Create Session
          <ArrowRightIcon className="size-4 group-hover:translate-x-1 transition-transform" />
        </Button>
      </div>
    </div>
  );
}

export default WelcomeSection;

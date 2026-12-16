import { Link, useLocation } from "react-router-dom";
import {
  BookOpenIcon,
  LayoutDashboardIcon,
  MessageCircleCode,
} from "lucide-react";
import { UserButton } from "@clerk/clerk-react";
import { Button } from "@/components/ui/button";
import ThemeToggle from "@/components/ThemeToggle";

const display = { fontFamily: "'Space Grotesk', sans-serif" };

function Navbar() {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-background/80 backdrop-blur-md border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* LOGO */}
        <Link to="/" className="flex items-center gap-3">
          <MessageCircleCode className="size-8 text-primary" />
          <div className="flex flex-col leading-none">
            <span
              style={display}
              className="font-bold text-xl tracking-tight text-foreground"
            >
              AlgoMeet
            </span>
            <span className="text-[11px] text-muted-foreground font-medium">
              Code Together
            </span>
          </div>
        </Link>

        {/* NAV LINKS */}
        <div className="flex items-center gap-1">
          <Button
            asChild
            variant={isActive("/problems") ? "default" : "ghost"}
            size="sm"
            className={"text-foreground"}
          >
            <Link to="/problems" className="flex items-center gap-2">
              <BookOpenIcon className="size-4" />
              <span className="hidden sm:inline">Problems</span>
            </Link>
          </Button>

          <Button
            asChild
            variant={isActive("/dashboard") ? "default" : "ghost"}
            size="sm"
          >
            <Link to="/dashboard" className="flex items-center gap-2">
              <LayoutDashboardIcon className="size-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
          </Button>

          <ThemeToggle />

          <div className="ml-2">
            <UserButton />
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;

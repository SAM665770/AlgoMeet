import { MaximizeIcon, ScanEyeIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

const display = { fontFamily: "'Space Grotesk', sans-serif" };

// ! covers the session page until the candidate is in fullscreen; the call
// ! keeps running behind it
function FocusModeGate({ hasStarted, leftForShare, onEnter }) {
  const title = leftForShare
    ? "Screen sharing took you out of fullscreen"
    : hasStarted
      ? "You left fullscreen"
      : "This interview uses focus mode";
  const text = leftForShare
    ? "That's expected and wasn't reported. Go back to fullscreen to continue; your screen stays shared."
    : hasStarted
      ? "Your interviewer has been told. Go back to fullscreen to continue."
      : "The interview runs in fullscreen. If you switch tabs, leave the window or exit fullscreen, you'll see a warning and your interviewer will be told.";

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-background/95 backdrop-blur-sm p-6">
      <div className="max-w-md text-center space-y-4">
        <div className="size-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
          <ScanEyeIcon className="size-8 text-primary" />
        </div>
        <h2 style={display} className="text-2xl font-bold text-foreground">
          {title}
        </h2>
        <p className="text-muted-foreground">{text}</p>
        <Button size="lg" className="gap-2" onClick={onEnter}>
          <MaximizeIcon className="size-4" />
          {hasStarted ? "Return to fullscreen" : "Enter fullscreen and start"}
        </Button>
      </div>
    </div>
  );
}

export default FocusModeGate;

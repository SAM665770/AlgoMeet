import { Code2Icon, LoaderIcon, PlusIcon } from "lucide-react";
import { PROBLEMS } from "@/data/problems";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const display = { fontFamily: "'Space Grotesk', sans-serif" };
const problems = Object.values(PROBLEMS);
const DURATIONS = [30, 45, 60];

function CreateSessionModal({
  isOpen,
  onClose,
  roomConfig,
  setRoomConfig,
  onCreateRoom,
  isCreating,
}) {
  const handleProblemChange = (title) => {
    const problem = problems.find((p) => p.title === title);
    setRoomConfig({ ...roomConfig, problemTitle: title, difficulty: problem.difficulty });
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle style={display} className="text-2xl">
            Create New Session
          </DialogTitle>
          <DialogDescription>
            Pick a problem and how your candidate joins.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              Problem <span className="text-destructive">*</span>
            </label>
            <Select value={roomConfig.problemTitle} onValueChange={handleProblemChange}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Choose a coding problem..." />
              </SelectTrigger>
              <SelectContent>
                {problems.map((problem) => (
                  <SelectItem key={problem.id} value={problem.title}>
                    {problem.title} ({problem.difficulty})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Length</label>
            <Select
              value={String(roomConfig.durationMinutes)}
              onValueChange={(value) =>
                setRoomConfig({ ...roomConfig, durationMinutes: Number(value) })
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DURATIONS.map((minutes) => (
                  <SelectItem key={minutes} value={String(minutes)}>
                    {minutes} minutes
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <label className="flex items-start gap-3 rounded-lg border border-border p-3 cursor-pointer">
            <input
              type="checkbox"
              checked={roomConfig.isPrivate}
              onChange={(e) => setRoomConfig({ ...roomConfig, isPrivate: e.target.checked })}
              className="mt-1 size-4 accent-primary"
            />
            <span className="text-sm">
              <span className="font-medium text-foreground">Private (invite link only)</span>
              <span className="block text-muted-foreground">
                Hidden from the lobby. You get a link to send your candidate; nobody else can
                join. Untick to let anyone on the dashboard join.
              </span>
            </span>
          </label>

          <label className="flex items-start gap-3 rounded-lg border border-border p-3 cursor-pointer">
            <input
              type="checkbox"
              checked={roomConfig.focusMode}
              onChange={(e) => setRoomConfig({ ...roomConfig, focusMode: e.target.checked })}
              className="mt-1 size-4 accent-primary"
            />
            <span className="text-sm">
              <span className="font-medium text-foreground">Focus mode</span>
              <span className="block text-muted-foreground">
                Your partner works in fullscreen. If they switch tabs, leave the window or
                exit fullscreen, they get a warning and you get an alert.
              </span>
            </span>
          </label>

          {roomConfig.problemTitle && (
            <div className="flex gap-3 rounded-lg border border-chart-1/30 bg-chart-1/10 p-4">
              <Code2Icon className="size-5 text-chart-1 shrink-0 mt-0.5" />
              <div className="text-sm space-y-1">
                <p className="font-semibold text-foreground">Room summary</p>
                <p className="text-muted-foreground">
                  Problem:{" "}
                  <span className="font-medium text-foreground">
                    {roomConfig.problemTitle}
                  </span>
                </p>
                <p className="text-muted-foreground">
                  Timer:{" "}
                  <span className="font-medium text-foreground">
                    {roomConfig.durationMinutes} minutes, from when your partner joins
                  </span>
                </p>
                <p className="text-muted-foreground">
                  Who can join:{" "}
                  <span className="font-medium text-foreground">
                    {roomConfig.isPrivate ? "only people with your invite link" : "anyone on the dashboard"}
                  </span>
                </p>
                <p className="text-muted-foreground">
                  Focus mode:{" "}
                  <span className="font-medium text-foreground">
                    {roomConfig.focusMode ? "on" : "off"}
                  </span>
                </p>
                <p className="text-muted-foreground">
                  Max participants:{" "}
                  <span className="font-medium text-foreground">2 (1-on-1)</span>
                </p>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            className="gap-2"
            onClick={onCreateRoom}
            disabled={isCreating || !roomConfig.problemTitle}
          >
            {isCreating ? (
              <LoaderIcon className="size-4 animate-spin" />
            ) : (
              <PlusIcon className="size-4" />
            )}
            {isCreating ? "Creating..." : "Create"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default CreateSessionModal;

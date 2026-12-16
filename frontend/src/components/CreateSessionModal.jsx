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
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle style={display} className="text-2xl">
            Create New Session
          </DialogTitle>
          <DialogDescription>
            Pick a problem and how your candidate joins.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          {/* ? problem and length side by side keep the dialog short enough
              ? to fit a laptop screen */}
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_9rem] gap-3">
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
                Hidden from the lobby. Only people with your link can join.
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
                Your partner works in fullscreen; you get an alert if they leave it or switch
                tabs.
              </span>
            </span>
          </label>

          {roomConfig.problemTitle && (
            <div className="flex gap-3 rounded-lg border border-chart-1/30 bg-chart-1/10 px-4 py-3">
              <Code2Icon className="size-5 text-chart-1 shrink-0 mt-0.5" />
              <p className="text-sm text-muted-foreground">
                <span className="font-medium text-foreground">{roomConfig.problemTitle}</span>
                {" · "}
                {roomConfig.durationMinutes} min from when your partner joins
                {" · "}
                {roomConfig.isPrivate ? "invite link only" : "open to the dashboard"}
                {" · "}
                focus mode {roomConfig.focusMode ? "on" : "off"}
                {" · "}
                1-on-1
              </p>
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

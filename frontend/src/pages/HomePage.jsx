import { Link } from "react-router-dom";
import {
  ArrowRightIcon,
  CheckIcon,
  Code2Icon,
  MessageCircleCode,
  UsersIcon,
  VideoIcon,
  MessageSquareIcon,
  SettingsIcon,
  MoreVerticalIcon,
  MicIcon,
  PhoneIcon,
  FileIcon,
  XIcon,
} from "lucide-react";
import { SignInButton } from "@clerk/clerk-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import ThemeToggle from "@/components/ThemeToggle";

const display = { fontFamily: "'Space Grotesk', sans-serif" };
const mono = { fontFamily: "'JetBrains Mono', monospace" };

function HomePage() {
  return (
    <div className="bg-background text-foreground min-h-screen">
      {/* NAVBAR */}
      <nav className="bg-background/80 backdrop-blur-md border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to={"/"} className="flex items-center gap-3">
            <div className="size-9 rounded-lg flex items-center justify-center">
              <MessageCircleCode className="size-10 text-foreground" />
            </div>

            <div className="flex flex-col leading-none">
              <span
                style={display}
                className="font-bold text-2xl tracking-tight text-foreground"
              >
                AlgoMeet
              </span>
              <span className="text-[13px] text-muted-foreground font-medium">
                Code Together
              </span>
            </div>
          </Link>

          <div className="flex gap-4 justify-center items-center">
            <SignInButton mode="modal">
              <Button className="rounded-lg gap-2 px-5">
                Get Started
                <ArrowRightIcon className="size-4" />
              </Button>
            </SignInButton>

            <ThemeToggle />
          </div>
        </div>
      </nav>

      {/* HERO */}
      <div className="max-w-7xl mx-auto px-6 py-20">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* LEFT */}
          <div className="space-y-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1.5">
              <span className="relative flex size-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-primary opacity-75 animate-ping" />
                <span className="relative inline-flex rounded-full size-2 bg-primary" />
              </span>
              <span className="text-xs font-semibold text-primary tracking-wide">
                REAL-TIME COLLABORATION
              </span>
            </div>

            <h1
              style={display}
              className="text-6xl leading-[1.05] font-bold tracking-tight text-foreground"
            >
              Code together,
              <br />
              <span className="text-primary">learn together.</span>
            </h1>

            <p className="text-lg text-muted-foreground leading-relaxed max-w-lg">
              The platform for collaborative coding interviews and pair
              programming. Connect face-to-face, code in real time, and walk
              into your next technical interview ready.
            </p>

            <div className="flex flex-wrap gap-2.5">
              {["Live Video Chat", "Code Editor", "Multi-Language"].map(
                (label) => (
                  <div
                    key={label}
                    className="flex items-center gap-1.5 rounded-full border border-border bg-muted px-3 py-1.5 text-sm font-medium text-muted-foreground"
                  >
                    <CheckIcon className="size-3.5 text-chart-1" />
                    {label}
                  </div>
                ),
              )}
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <SignInButton mode="modal">
                <Button className="h-12 rounded-lg px-6 gap-2 text-base">
                  Start Coding Now
                  <ArrowRightIcon className="size-4" />
                </Button>
              </SignInButton>
              {/* ? the demo plays in a popup on this page; closing it unmounts the
                  ? video, which stops it */}
              <Dialog>
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    className="h-12 rounded-lg px-6 gap-2 text-base font-medium"
                  >
                    <VideoIcon className="size-5" />
                    Watch Demo
                  </Button>
                </DialogTrigger>
                <DialogContent
                  showCloseButton={false}
                  className="gap-0 overflow-hidden bg-black p-0 sm:max-w-5xl"
                >
                  <DialogTitle className="sr-only">AlgoMeet demo</DialogTitle>
                  <DialogDescription className="sr-only">
                    A 78-second walkthrough of an interview in AlgoMeet.
                  </DialogDescription>
                  <video
                    src="/demo/algomeet-demo.mp4"
                    poster="/demo/algomeet-demo-poster.jpg"
                    className="aspect-video w-full"
                    controls
                    autoPlay
                    playsInline
                  />
                  <DialogClose asChild>
                    <button
                      className="absolute right-3 top-3 rounded-full bg-black/60 p-1.5 text-white hover:bg-black/80"
                      aria-label="Close the demo"
                    >
                      <XIcon className="size-5" />
                    </button>
                  </DialogClose>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* RIGHT — Interview Room mockup */}
          <div className="relative">
            <div className="absolute -inset-6 bg-primary/10 rounded-[2rem] -z-10" />
            <div className="rounded-2xl bg-card shadow-2xl shadow-black/50 border border-border overflow-hidden">
              {/* Room header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                <div className="flex items-center gap-2">
                  <span className="relative flex size-2">
                    <span className="absolute inline-flex h-full w-full rounded-full bg-chart-2 opacity-75 animate-ping" />
                    <span className="relative inline-flex rounded-full size-2 bg-chart-2" />
                  </span>
                  <span className="text-sm font-medium text-foreground">
                    Interview Room
                  </span>
                  <span className="text-xs text-muted-foreground">
                    · 2 participants
                  </span>
                </div>
                <div className="flex items-center gap-3 text-muted-foreground">
                  <UsersIcon className="size-4 hover:scale-110 hover:text-foreground" />
                  <MessageSquareIcon className="size-4 hover:scale-110 hover:text-foreground" />
                  <SettingsIcon className="size-4 hover:scale-110 hover:text-foreground" />
                  <MoreVerticalIcon className="size-4 hover:scale-110 hover:text-foreground" />
                </div>
              </div>

              <div className="grid grid-cols-[1fr_150px] gap-0">
                {/* Editor */}
                <div className="border-r border-border">
                  <div className="flex items-center gap-2 px-3 py-2 border-b border-border bg-muted/30">
                    <FileIcon className="size-3.5 text-muted-foreground" />
                    <span className="text-xs text-foreground/70" style={mono}>
                      main.py
                    </span>
                  </div>
                  <div
                    style={mono}
                    className="text-[13px] leading-6 p-4 text-foreground/80"
                  >
                    <div className="flex">
                      <span className="text-muted-foreground w-5 select-none">
                        1
                      </span>
                      <span>
                        <span className="text-[#C792EA]">def</span>{" "}
                        <span className="text-[#82AAFF]">twoSum</span>(nums,
                        target):
                      </span>
                    </div>
                    <div className="flex">
                      <span className="text-muted-foreground w-5 select-none">
                        2
                      </span>
                      <span>&nbsp;&nbsp;seen = {"{}"}</span>
                    </div>
                    <div className="flex">
                      <span className="text-muted-foreground w-5 select-none">
                        3
                      </span>
                      <span>
                        &nbsp;&nbsp;<span className="text-[#C792EA]">for</span>{" "}
                        i, num <span className="text-[#C792EA]">in</span>{" "}
                        enumerate(nums):
                      </span>
                    </div>
                    <div className="flex">
                      <span className="text-muted-foreground w-5 select-none">
                        4
                      </span>
                      <span>
                        &nbsp;&nbsp;&nbsp;&nbsp;complement = target - num
                      </span>
                    </div>
                    <div className="flex">
                      <span className="text-muted-foreground w-5 select-none">
                        5
                      </span>
                      <span>
                        &nbsp;&nbsp;&nbsp;&nbsp;
                        <span className="text-[#C792EA]">
                          if
                        </span> complement{" "}
                        <span className="text-[#C792EA]">in</span> seen:
                      </span>
                    </div>
                    <div className="flex">
                      <span className="text-muted-foreground w-5 select-none">
                        6
                      </span>
                      <span>
                        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                        <span className="text-[#C792EA]">return</span>{" "}
                        [seen[complement], i]
                        <span className="inline-block w-1.75 h-3.5 bg-foreground/70 ml-1 animate-pulse align-middle" />
                      </span>
                    </div>
                    <div className="flex">
                      <span className="text-muted-foreground w-5 select-none">
                        7
                      </span>
                      <span>&nbsp;&nbsp;&nbsp;&nbsp;seen[num] = i</span>
                    </div>
                    <div className="flex">
                      <span className="text-muted-foreground w-5 select-none">
                        8
                      </span>
                      <span>
                        &nbsp;&nbsp;
                        <span className="text-[#C792EA]">return</span> []
                      </span>
                    </div>
                  </div>
                  <div
                    className="flex items-center justify-between px-3 py-1.5 border-t border-border text-[11px] text-muted-foreground"
                    style={mono}
                  >
                    <span>Ln 6, Col 30 · Spaces: 4</span>
                    <span className="flex items-center gap-1 text-chart-2">
                      <CheckIcon className="size-3" /> Connected
                    </span>
                  </div>
                </div>

                {/* Video tiles */}
                <div className="flex flex-col gap-1.5 p-1.5 bg-black/20">
                  {[
                    {
                      initials: "SP",
                      from: "#6C6FF7",
                      to: "#A5A8FA",
                      name: "You",
                    },
                    {
                      initials: "AJ",
                      from: "#F5A623",
                      to: "#F7C873",
                      name: "Alex Johnson",
                    },
                  ].map((p) => (
                    <div
                      key={p.initials}
                      className="relative aspect-square rounded-lg overflow-hidden flex items-center justify-center"
                      style={{
                        background: `linear-gradient(135deg, ${p.from}, ${p.to})`,
                      }}
                    >
                      <span
                        style={display}
                        className="text-white font-bold text-lg opacity-90"
                      >
                        {p.initials}
                      </span>
                      <span className="absolute bottom-1.5 left-1.5 text-[10px] text-white/90 bg-black/30 rounded px-1.5 py-0.5">
                        {p.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center justify-center gap-3 py-3 border-t border-border">
                <button
                  aria-label="Toggle microphone"
                  className="size-9 rounded-full bg-muted hover:bg-muted/80 flex items-center justify-center text-muted-foreground hover:scale-110"
                >
                  <MicIcon className="size-4" />
                </button>
                <button
                  aria-label="Toggle video"
                  className="size-9 rounded-full bg-muted hover:bg-muted/80 flex items-center justify-center text-muted-foreground hover:scale-110"
                >
                  <VideoIcon className="size-4" />
                </button>
                <button
                  aria-label="End call"
                  className="size-9 rounded-full bg-destructive hover:bg-destructive/90 hover:scale-110 flex items-center justify-center text-white"
                >
                  <PhoneIcon className="size-4 rotate-135" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* FEATURES */}
      <div className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-14">
          <span className="text-xs font-bold tracking-widest text-primary">
            FEATURES
          </span>
          <h2
            style={display}
            className="text-4xl font-bold tracking-tight mt-3 mb-3 text-foreground"
          >
            Everything you need to <span className="text-primary">succeed</span>
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Powerful features designed to make your coding interviews seamless
            and productive.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              icon: VideoIcon,
              title: "HD Video Call",
              desc: "Crystal clear video and audio for seamless communication during interviews.",
            },
            {
              icon: Code2Icon,
              title: "Live Code Editor",
              desc: "Collaborate in real time with syntax highlighting and multi-language support.",
            },
            {
              icon: UsersIcon,
              title: "Easy Collaboration",
              desc: "Share your screen, discuss solutions, and learn from each other in real time.",
            },
          ].map(({ icon: Icon, title, desc }) => (
            <Card
              key={title}
              className="border-border bg-card shadow-none hover:bg-muted/50 hover:-translate-y-0.5 transition-all duration-200"
            >
              <CardContent className="p-7">
                <div className="size-11 rounded-xl bg-primary/15 flex items-center justify-center mb-5">
                  <Icon className="size-5 text-primary" />
                </div>
                <h3
                  style={display}
                  className="text-lg font-semibold mb-2 text-foreground"
                >
                  {title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {desc}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

export default HomePage;

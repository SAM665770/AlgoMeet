import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CallControls,
  CallingState,
  DefaultParticipantViewUI,
  ParticipantView,
  useCallStateHooks,
} from "@stream-io/video-react-sdk";
import {
  Channel,
  Chat,
  MessageInput,
  MessageList,
  Thread,
  Window,
} from "stream-chat-react";
import { Loader2Icon, MessageSquareIcon, UsersIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/hooks/useTheme";

import "@stream-io/video-react-sdk/dist/css/styles.css";
import "stream-chat-react/dist/css/v2/index.css";

// ! must be rendered inside <StreamVideo> and <StreamCall>: the hooks read that call
function VideoCallUI({ chatClient, channel, onLeave }) {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { useCallCallingState, useParticipantCount, useParticipants } =
    useCallStateHooks();
  const callingState = useCallCallingState();
  const participantCount = useParticipantCount();
  const participants = useParticipants();
  const [isChatOpen, setIsChatOpen] = useState(false);

  if (callingState === CallingState.JOINING) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <Loader2Icon className="size-10 mx-auto animate-spin text-primary mb-3" />
          <p className="text-muted-foreground">Joining call...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full str-video">
      <div className="h-full flex flex-col gap-3 min-w-0">
        {/* participants + chat toggle */}
        <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card p-3">
          <div className="flex items-center gap-2 text-foreground">
            <UsersIcon className="size-5 text-primary" />
            <span className="font-semibold">
              {participantCount} {participantCount === 1 ? "participant" : "participants"}
            </span>
          </div>
          {chatClient && channel && (
            <Button
              size="sm"
              variant={isChatOpen ? "default" : "ghost"}
              className="gap-2"
              onClick={() => setIsChatOpen((open) => !open)}
            >
              <MessageSquareIcon className="size-4" />
              Chat
            </Button>
          )}
        </div>

        {/* ? a session is 1-on-1, so the two videos are stacked at equal height
            (SpeakerLayout's spotlight pushed the second tile out of a narrow column) */}
        <div
          className={`${isChatOpen ? "h-2/5 shrink-0" : "flex-1"} min-h-0 flex flex-col gap-3`}
        >
          {participants.map((participant) => (
            <div
              key={participant.sessionId}
              className="flex-1 min-h-0 rounded-lg overflow-hidden bg-muted/40"
            >
              {/* ! no per-person menu: its kick / block / mute-others actions don't belong
                  in an interview; the host ends the session instead */}
              <ParticipantView
                participant={participant}
                ParticipantViewUI={<DefaultParticipantViewUI showMenuButton={false} />}
              />
            </div>
          ))}
        </div>

        {/* CHAT: under the videos, so it fits a narrow column */}
        {chatClient && channel && isChatOpen && (
          <div className="flex-1 min-h-0 flex flex-col rounded-lg border border-border overflow-hidden bg-card">
            <div className="p-3 border-b border-border flex items-center justify-between">
              <h3 className="font-semibold text-foreground">Session Chat</h3>
              <button
                onClick={() => setIsChatOpen(false)}
                className="text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Close chat"
              >
                <XIcon className="size-5" />
              </button>
            </div>
            <div className="flex-1 min-h-0">
              <Chat
                client={chatClient}
                theme={theme === "dark" ? "str-chat__theme-dark" : "str-chat__theme-light"}
              >
                <Channel channel={channel}>
                  <Window>
                    <MessageList />
                    <MessageInput />
                  </Window>
                  <Thread />
                </Channel>
              </Chat>
            </div>
          </div>
        )}

        <div className="rounded-lg border border-border bg-card p-3 flex flex-wrap justify-center">
          {/* ? the session page decides what leaving means (host may end the session) */}
          <CallControls onLeave={onLeave ?? (() => navigate("/dashboard"))} />
        </div>
      </div>
    </div>
  );
}

export default VideoCallUI;

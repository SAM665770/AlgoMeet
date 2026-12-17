import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CallingState,
  CancelCallButton,
  DefaultParticipantViewUI,
  hasScreenShare,
  OwnCapability,
  ParticipantView,
  ReactionsButton,
  RecordCallButton,
  Restricted,
  ScreenShareButton,
  SpeakingWhileMutedNotification,
  ToggleAudioPublishingButton,
  ToggleVideoPublishingButton,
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
import {
  Loader2Icon,
  MaximizeIcon,
  MessageSquareIcon,
  MonitorUpIcon,
  UsersIcon,
  XIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/hooks/useTheme";

import "@stream-io/video-react-sdk/dist/css/styles.css";
import "stream-chat-react/dist/css/v2/index.css";

// ! must be rendered inside <StreamVideo> and <StreamCall>: the hooks read that call
function VideoCallUI({ chatClient, channel, onLeave, onScreenShareClick }) {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { useCallCallingState, useParticipantCount, useParticipants } =
    useCallStateHooks();
  const callingState = useCallCallingState();
  const participantCount = useParticipantCount();
  const participants = useParticipants();
  const [isChatOpen, setIsChatOpen] = useState(false);
  const screenRef = useRef(null);

  // ! someone sharing their screen: it gets the big tile, cameras go small below
  const sharer = participants.find(hasScreenShare);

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

        {/* ? a shared screen. Your own share shows a note instead of itself,
            ? which would be a picture of a picture of a picture */}
        {sharer && (
          <div
            ref={screenRef}
            className={`${isChatOpen ? "h-2/5 shrink-0" : "flex-[3]"} min-h-0 relative rounded-lg overflow-hidden bg-black`}
          >
            {sharer.isLocalParticipant ? (
              <div className="h-full flex flex-col items-center justify-center gap-2 text-center p-4">
                <MonitorUpIcon className="size-8 text-primary" />
                <p className="text-sm text-white">You're sharing your screen</p>
              </div>
            ) : (
              <>
                <ParticipantView
                  participant={sharer}
                  trackType="screenShareTrack"
                  ParticipantViewUI={null}
                />
                <span className="absolute left-2 bottom-2 rounded bg-black/60 px-2 py-0.5 text-xs text-white">
                  {sharer.name || "Your partner"}'s screen
                </span>
                <button
                  onClick={() => screenRef.current?.requestFullscreen?.()}
                  className="absolute right-2 top-2 rounded-md bg-black/60 p-1.5 text-white hover:bg-black/80"
                  aria-label="Show the shared screen full size"
                  title="Full size"
                >
                  <MaximizeIcon className="size-4" />
                </button>
              </>
            )}
          </div>
        )}

        {/* ? a session is 1-on-1, so the two videos are stacked at equal height
            (SpeakerLayout's spotlight pushed the second tile out of a narrow column);
            while a screen is shared they sit side by side in a short row */}
        <div
          className={
            sharer
              ? "h-28 shrink-0 grid grid-cols-2 gap-3"
              : `${isChatOpen ? "h-2/5 shrink-0" : "flex-1"} min-h-0 flex flex-col gap-3`
          }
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

        {/* ? Stream's CallControls, button for button, so the Share screen click can
            ? warn focus mode first: the browser's picker takes the page out of fullscreen */}
        <div className="rounded-lg border border-border bg-card p-3 flex flex-wrap justify-center">
          <div className="str-video__call-controls">
            <Restricted requiredGrants={[OwnCapability.SEND_AUDIO]}>
              <SpeakingWhileMutedNotification>
                <ToggleAudioPublishingButton />
              </SpeakingWhileMutedNotification>
            </Restricted>
            <Restricted requiredGrants={[OwnCapability.SEND_VIDEO]}>
              <ToggleVideoPublishingButton />
            </Restricted>
            <Restricted requiredGrants={[OwnCapability.CREATE_REACTION]}>
              <ReactionsButton />
            </Restricted>
            <Restricted requiredGrants={[OwnCapability.SCREENSHARE]}>
              <span className="contents" onClickCapture={onScreenShareClick}>
                <ScreenShareButton />
              </span>
            </Restricted>
            <Restricted
              requiredGrants={[OwnCapability.START_RECORD_CALL, OwnCapability.STOP_RECORD_CALL]}
            >
              <RecordCallButton />
            </Restricted>
            {/* ? the session page decides what leaving means (host may end the session) */}
            <CancelCallButton onLeave={onLeave ?? (() => navigate("/dashboard"))} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default VideoCallUI;

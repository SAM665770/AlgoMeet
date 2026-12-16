import { useEffect, useState } from "react";
import { StreamChat } from "stream-chat";
import toast from "react-hot-toast";
import { initializeStreamClient, disconnectStreamClient } from "@/lib/stream";
import { sessionApi } from "@/api/sessions";

/**
 * Connects the current user to the session's Stream video call and chat channel.
 * Both use the session's callId, and one backend token works for both.
 */
const useStreamClient = (session, loadingSession, isHost, isParticipant) => {
  const [streamClient, setStreamClient] = useState(null);
  const [call, setCall] = useState(null);
  const [chatClient, setChatClient] = useState(null);
  const [channel, setChannel] = useState(null);
  const [connecting, setConnecting] = useState(true);

  // ? depend on the ids, not the whole session object: the session is polled
  // ? every 5 s, and a new object each time would leave and rejoin the call
  const callId = session?.callId;
  const isActive = session?.status === "active";
  const canJoin = isHost || isParticipant;

  useEffect(() => {
    if (loadingSession || !callId || !isActive || !canJoin) return;

    let cancelled = false;
    let videoCall = null;
    let chatClientInstance = null;

    const initCall = async () => {
      try {
        const { token, userId, userName, userImage } =
          await sessionApi.getStreamToken();
        const user = { id: userId, name: userName, image: userImage };

        // ! video
        const client = await initializeStreamClient(user, token);
        videoCall = client.call("default", callId);
        await videoCall.join({ create: true });

        // ! chat
        chatClientInstance = StreamChat.getInstance(
          import.meta.env.VITE_STREAM_API_KEY,
        );
        if (!chatClientInstance.userID) {
          await chatClientInstance.connectUser(user, token);
        }
        const chatChannel = chatClientInstance.channel("messaging", callId);
        await chatChannel.watch();

        if (cancelled) return;
        setStreamClient(client);
        setCall(videoCall);
        setChatClient(chatClientInstance);
        setChannel(chatChannel);
      } catch (error) {
        if (!cancelled) {
          toast.error("Failed to join video call");
          console.error("Error init call", error);
        }
      } finally {
        if (!cancelled) setConnecting(false);
      }
    };

    initCall();

    // ! cleanup: leave the call and disconnect when the page closes
    return () => {
      cancelled = true;
      (async () => {
        try {
          if (videoCall) await videoCall.leave();
          if (chatClientInstance) await chatClientInstance.disconnectUser();
          await disconnectStreamClient();
        } catch (error) {
          console.error("Cleanup error:", error);
        }
      })();
    };
  }, [callId, isActive, canJoin, loadingSession]);

  // ? show the spinner while the session loads, while a visitor is still being
  // ? added as participant (canJoin is false until then), and while connecting
  const isInitializingCall =
    loadingSession || (isActive && (!canJoin || connecting));

  return { streamClient, call, chatClient, channel, isInitializingCall };
};

export default useStreamClient;

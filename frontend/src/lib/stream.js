import { StreamVideoClient } from "@stream-io/video-react-sdk";

const apiKey = import.meta.env.VITE_STREAM_API_KEY;

// ! one video client per browser tab (a singleton): creating a new one on every
// ! render would open extra WebSocket connections to Stream
let client = null;

export const initializeStreamClient = async (user, token) => {
  // ? same user already connected: reuse the client
  if (client && client.streamClient?.userID === user.id) return client;

  if (client) await disconnectStreamClient();

  if (!apiKey) throw new Error("Stream API key is not provided.");

  client = new StreamVideoClient({ apiKey, user, token });

  return client;
};

export const disconnectStreamClient = async () => {
  if (!client) return;
  try {
    await client.disconnectUser();
  } catch (error) {
    console.error("Error disconnecting Stream client:", error);
  } finally {
    client = null;
  }
};

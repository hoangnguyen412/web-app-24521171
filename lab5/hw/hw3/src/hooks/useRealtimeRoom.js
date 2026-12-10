import { useEffect, useRef, useState } from "react";
import Pusher from "pusher-js";

export function useRealtimeRoom(roomId, user, onMessage) {
  const clientRef = useRef(null);
  const callbackRef = useRef(onMessage);
  const [state, setState] = useState("unconfigured");
  useEffect(() => {
    callbackRef.current = onMessage;
  }, [onMessage]);
  useEffect(() => {
    const key = import.meta.env.VITE_PUSHER_KEY,
      cluster = import.meta.env.VITE_PUSHER_CLUSTER;
    if (!user || !key || !cluster) return;
    const base = import.meta.env.VITE_API_BASE_URL || "";
    const client = new Pusher(key, {
      cluster,
      forceTLS: true,
      channelAuthorization: {
        transport: "ajax",
        endpoint: `${base}/api/pusher/auth`,
        customHandler: async (params, callback) => {
          try {
            const token = await user.getIdToken();
            const response = await fetch(`${base}/api/pusher/auth`, {
              method: "POST",
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/x-www-form-urlencoded",
              },
              body: new URLSearchParams({
                socket_id: params.socketId,
                channel_name: params.channelName,
              }),
            });
            if (!response.ok)
              throw new Error(
                `Channel authorization failed (${response.status})`,
              );
            callback(null, await response.json());
          } catch (error) {
            callback(error, null);
          }
        },
      },
    });
    clientRef.current = client;
    const onState = ({ current }) => setState(current);
    client.connection.bind("state_change", onState);
    return () => {
      client.connection.unbind("state_change", onState);
      client.disconnect();
      clientRef.current = null;
    };
  }, [user]);
  useEffect(() => {
    const client = clientRef.current;
    if (!client || !roomId) return;
    const name = `private-room-${roomId}`;
    const channel = client.subscribe(name);
    const receive = (message) => {
      if (message.roomId === roomId) callbackRef.current?.(message);
    };
    channel.bind("chat-message", receive);
    const onError = () => setState("error");
    channel.bind("pusher:subscription_error", onError);
    return () => {
      channel.unbind("chat-message", receive);
      channel.unbind("pusher:subscription_error", onError);
      client.unsubscribe(name);
    };
  }, [roomId, user]);
  return state;
}

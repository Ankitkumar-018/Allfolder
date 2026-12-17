import { io, type Socket } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000";

export interface JobStatusEvent {
  projectId: string;
  stage:
    | "uploading"
    | "analyzing_script"
    | "creating_slide_plan"
    | "generating_slides"
    | "generating_voice"
    | "building_timeline"
    | "rendering"
    | "completed"
    | "failed";
  progress: number;
  message?: string;
}

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    socket = io(SOCKET_URL, { autoConnect: true, transports: ["websocket"] });
  }
  return socket;
}

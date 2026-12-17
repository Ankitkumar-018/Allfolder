import { useEffect, useState } from "react";
import { getSocket, type JobStatusEvent } from "../../services/socket";

export function useJobStatus(projectId: string | undefined) {
  const [status, setStatus] = useState<JobStatusEvent | null>(null);

  useEffect(() => {
    if (!projectId) return;
    const socket = getSocket();
    socket.emit("project:subscribe", projectId);

    function handleStatus(event: JobStatusEvent) {
      if (event.projectId === projectId) setStatus(event);
    }

    socket.on("job:status", handleStatus);
    return () => {
      socket.off("job:status", handleStatus);
    };
  }, [projectId]);

  return status;
}

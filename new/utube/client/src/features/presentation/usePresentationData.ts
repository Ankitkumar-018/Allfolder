import { useEffect, useState } from "react";
import { presentationApi, type Slide, type Timeline } from "../../services/presentationApi";

export function usePresentationData(projectId: string | undefined) {
  const [slides, setSlides] = useState<Slide[] | null>(null);
  const [timeline, setTimeline] = useState<Timeline | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!projectId) return;
    Promise.all([presentationApi.getSlides(projectId), presentationApi.getTimeline(projectId)])
      .then(([slidesRes, timelineRes]) => {
        setSlides(slidesRes);
        setTimeline(timelineRes);
      })
      .catch((err) => setError((err as Error).message));
  }, [projectId]);

  return { slides, timeline, error };
}

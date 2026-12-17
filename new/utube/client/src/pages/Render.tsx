import { useParams } from "react-router-dom";
import PresentationPlayer from "../features/presentation/PresentationPlayer";
import { usePresentationData } from "../features/presentation/usePresentationData";

declare global {
  interface Window {
    __RENDER_COMPLETE__?: boolean;
  }
}

export default function Render() {
  const { id } = useParams<{ id: string }>();
  const { slides, timeline, error } = usePresentationData(id);

  if (error) return <div className="h-screen w-screen bg-black text-red-400">{error}</div>;
  if (!slides || !timeline) return <div className="h-screen w-screen bg-black" />;

  return (
    <PresentationPlayer
      slides={slides}
      timeline={timeline}
      mode="render"
      fullBleed
      onComplete={() => {
        window.__RENDER_COMPLETE__ = true;
      }}
    />
  );
}

import { Link, useParams } from "react-router-dom";
import PresentationPlayer from "../features/presentation/PresentationPlayer";
import { usePresentationData } from "../features/presentation/usePresentationData";

export default function Presentation() {
  const { id } = useParams<{ id: string }>();
  const { slides, timeline, error } = usePresentationData(id);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-black">
      <div className="mb-4 w-full max-w-5xl px-4">
        <Link to={`/projects/${id}`} className="text-sm text-neutral-400 hover:text-neutral-200">
          ← Back to project
        </Link>
      </div>

      <div className="w-full max-w-5xl px-4">
        {error && <p className="text-red-400">{error}</p>}
        {!error && (!slides || !timeline) && <p className="text-neutral-400">Loading presentation…</p>}
        {slides && timeline && <PresentationPlayer slides={slides} timeline={timeline} mode="preview" />}
      </div>
    </div>
  );
}

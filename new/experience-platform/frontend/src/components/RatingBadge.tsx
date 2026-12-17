import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function RatingBadge({ rating, className }: { rating: number; className?: string }) {
  // Must match backend/app/services/rating.py's thresholds.
  const color = rating >= 4.5 ? "text-rag-green" : rating >= 4.2 ? "text-rag-amber" : "text-rag-red";
  return (
    <span className={cn("inline-flex items-center gap-1 text-sm font-medium", color, className)}>
      <Star className="h-3.5 w-3.5 fill-current" />
      {rating.toFixed(1)}
    </span>
  );
}

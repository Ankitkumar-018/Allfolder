import { Badge } from "@/components/ui/badge";
import type { RAGStatus } from "@/types";
import { cn } from "@/lib/utils";

const LABEL: Record<RAGStatus, string> = { green: "Green", amber: "Amber", red: "Red" };

export function RAGBadge({ status, className }: { status: RAGStatus; className?: string }) {
  return (
    <Badge variant={status} className={cn("gap-1.5", className)}>
      <span
        className={cn("h-1.5 w-1.5 rounded-full", {
          "bg-rag-green": status === "green",
          "bg-rag-amber": status === "amber",
          "bg-rag-red": status === "red",
        })}
      />
      {LABEL[status]}
    </Badge>
  );
}

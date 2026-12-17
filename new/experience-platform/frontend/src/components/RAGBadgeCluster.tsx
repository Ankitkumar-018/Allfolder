import { Badge } from "@/components/ui/badge";
import type { RagDistribution } from "@/types";

// The "R0 A1 G13" pill cluster shown on Batches/Hosts rows — one small
// badge per RAG count, red/amber/green in that fixed order.
export function RAGBadgeCluster({ distribution }: { distribution: RagDistribution }) {
  return (
    <div className="flex items-center gap-1">
      <Badge variant="red" className="font-mono">
        R{distribution.red}
      </Badge>
      <Badge variant="amber" className="font-mono">
        A{distribution.amber}
      </Badge>
      <Badge variant="green" className="font-mono">
        G{distribution.green}
      </Badge>
    </div>
  );
}

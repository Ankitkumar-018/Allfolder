"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import type { ColumnDef } from "@tanstack/react-table";
import { MetricCard } from "@/components/MetricCard";
import { RatingBadge } from "@/components/RatingBadge";
import { DataTable } from "@/components/DataTable";
import { formatDate } from "@/lib/utils";
import { api } from "@/services/api";
import type { HostSummary, Session } from "@/types";

function formatDuration(minutes: number | null): string {
  if (minutes == null) return "—";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

const columns: ColumnDef<Session>[] = [
  { accessorKey: "sessionDate", header: "Date", cell: ({ row }) => formatDate(row.original.sessionDate) },
  { accessorKey: "sessionName", header: "Session" },
  { accessorKey: "batchName", header: "Batch" },
  { accessorKey: "durationMinutes", header: "Dur.", cell: ({ row }) => formatDuration(row.original.durationMinutes) },
  { accessorKey: "rating", header: "Rating", cell: ({ row }) => <RatingBadge rating={row.original.rating} /> },
];

export default function HostDetailPage() {
  const { hostId } = useParams<{ hostId: string }>();
  const [host, setHost] = useState<HostSummary | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);

  useEffect(() => {
    api.getHost(hostId).then(setHost).catch(() => toast.error("Failed to load host."));
    api.getHostSessions(hostId).then(setSessions).catch(() => toast.error("Failed to load host sessions."));
  }, [hostId]);

  if (!host) return <p className="text-sm text-muted-foreground">Loading host...</p>;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted-foreground">Hosts / {host.name}</p>
        <h1 className="text-2xl font-semibold">{host.name}</h1>
        <p className="text-sm text-muted-foreground">
          {host.batches} batch{host.batches === 1 ? "" : "es"}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard title="Avg Rating" value={host.average.toFixed(1)} />
        <MetricCard title="Highest" value={host.highest} />
        <MetricCard title="Lowest" value={host.lowest} />
        <MetricCard title="Avg Last 3" value={host.last3Average.toFixed(1)} />
      </div>

      <div className="flex items-center gap-4 text-sm">
        <span className="text-rag-red font-medium">{host.ragDistribution.red} red</span>
        <span className="text-rag-amber font-medium">{host.ragDistribution.amber} amber</span>
        <span className="text-rag-green font-medium">{host.ragDistribution.green} green</span>
      </div>

      <DataTable columns={columns} data={sessions} emptyMessage="No sessions for this host yet." />
    </div>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { History } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/DataTable";
import { FilterBar } from "@/components/FilterBar";
import { RAGBadgeCluster } from "@/components/RAGBadgeCluster";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { api } from "@/services/api";
import type { Batch } from "@/types";

function AvgPill({ value, status }: { value: number; status: Batch["status"] }) {
  return (
    <span
      className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold", {
        "bg-rag-green/15 text-rag-green": status === "green",
        "bg-rag-amber/15 text-rag-amber": status === "amber",
        "bg-rag-red/15 text-rag-red": status === "red",
      })}
    >
      {value.toFixed(1)}
    </span>
  );
}

export default function BatchesPage() {
  const router = useRouter();
  const [batches, setBatches] = useState<Batch[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    api.getBatches().then(setBatches).catch(() => toast.error("Failed to load batches."));
  }, []);

  const filtered = useMemo(
    () => batches.filter((b) => b.name.toLowerCase().includes(search.toLowerCase())),
    [batches, search]
  );

  const columns: ColumnDef<Batch>[] = [
    { accessorKey: "name", header: "Batch" },
    { accessorKey: "average", header: "Avg", cell: ({ row }) => <AvgPill value={row.original.average} status={row.original.status} /> },
    { accessorKey: "highest", header: "High" },
    { accessorKey: "lowest", header: "Low" },
    { accessorKey: "last3Average", header: "Last 3", cell: ({ row }) => row.original.last3Average.toFixed(1) },
    { accessorKey: "sessions", header: "Total Sessions" },
    {
      id: "ragDistribution",
      header: "Sessions",
      cell: ({ row }) => <RAGBadgeCluster distribution={row.original.ragDistribution} />,
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <Link href={`/batches/${row.original.id}`}>
            <Button variant="outline" size="sm">
              Open
            </Button>
          </Link>
          <Link href="/history">
            <Button variant="ghost" size="icon" title="View edit history">
              <History className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Batches</h1>
        <p className="text-sm text-muted-foreground">All active and completed batches.</p>
      </div>

      <FilterBar searchValue={search} onSearchChange={setSearch} searchPlaceholder="Search by batch code" />

      <DataTable columns={columns} data={filtered} onRowClick={(row) => router.push(`/batches/${row.id}`)} emptyMessage="No batches found." />
    </div>
  );
}

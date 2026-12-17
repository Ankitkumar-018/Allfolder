"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/DataTable";
import { FilterBar } from "@/components/FilterBar";
import { RAGBadgeCluster } from "@/components/RAGBadgeCluster";
import { Button } from "@/components/ui/button";
import { api } from "@/services/api";
import type { HostBatchRow } from "@/types";

const columns: ColumnDef<HostBatchRow>[] = [
  { accessorKey: "hostName", header: "Host" },
  { accessorKey: "batchName", header: "Batch" },
  { accessorKey: "average", header: "Avg", cell: ({ row }) => row.original.average.toFixed(1) },
  { accessorKey: "highest", header: "High" },
  { accessorKey: "lowest", header: "Low" },
  { accessorKey: "last3Average", header: "Last 3", cell: ({ row }) => row.original.last3Average.toFixed(1) },
  {
    id: "ragDistribution",
    header: "Sessions",
    cell: ({ row }) => <RAGBadgeCluster distribution={row.original.ragDistribution} />,
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => (
      <div onClick={(e) => e.stopPropagation()}>
        <Link href={`/hosts/${row.original.hostId}`}>
          <Button variant="outline" size="sm">
            Open
          </Button>
        </Link>
      </div>
    ),
  },
];

export default function HostsPage() {
  const router = useRouter();
  const [hosts, setHosts] = useState<HostBatchRow[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    api.getHosts().then(setHosts).catch(() => toast.error("Failed to load hosts."));
  }, []);

  const filtered = useMemo(
    () => hosts.filter((h) => h.hostName.toLowerCase().includes(search.toLowerCase())),
    [hosts, search]
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Hosts</h1>
        <p className="text-sm text-muted-foreground">Performance across all hosts.</p>
      </div>
      <FilterBar searchValue={search} onSearchChange={setSearch} searchPlaceholder="Search hosts by name" />
      <DataTable
        columns={columns}
        data={filtered}
        onRowClick={(row) => router.push(`/hosts/${row.hostId}`)}
        emptyMessage="No hosts found."
      />
    </div>
  );
}

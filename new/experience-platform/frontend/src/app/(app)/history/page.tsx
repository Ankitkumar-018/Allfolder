"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { api } from "@/services/api";
import type { AuditLogEntry, Batch } from "@/types";

const ACTION_LABELS: Record<string, string> = {
  create_remark: "Remark added",
  create_correction: "Correction",
  change_role: "Role changed",
  reassign_batches: "Batches reassigned",
  deactivate_user: "User status changed",
  reactivate_user: "User status changed",
};

const ACTIONS = Object.keys(ACTION_LABELS);

function field(details: Record<string, unknown> | null | undefined, camel: string, snake: string): unknown {
  if (!details) return undefined;
  return details[camel] ?? details[snake];
}

function initials(name: string | null): string {
  if (!name) return "?";
  return name
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function dayLabel(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const entryDay = new Date(d.getFullYear(), d.getMonth(), d.getDate());

  const dd = String(entryDay.getDate()).padStart(2, "0");
  const mm = String(entryDay.getMonth() + 1).padStart(2, "0");
  const yyyy = entryDay.getFullYear();
  const dateStr = `${dd}-${mm}-${yyyy}`;

  if (entryDay.getTime() === today.getTime()) return `TODAY — ${dateStr}`;
  if (entryDay.getTime() === yesterday.getTime()) return `YESTERDAY — ${dateStr}`;
  return dateStr;
}

function timeLabel(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
}

function describeAction(entry: AuditLogEntry): string {
  const details = entry.details;
  switch (entry.action) {
    case "create_remark": {
      const remarkType = (field(details, "remarkType", "remark_type") as string) ?? "";
      const old = field(details, "old", "old");
      const label = remarkType ? `${remarkType.charAt(0).toUpperCase()}${remarkType.slice(1)} remarks` : "remarks";
      return old ? `edited ${label}` : `added ${label}`;
    }
    case "create_correction": {
      const fieldName = (field(details, "field", "field") as string) ?? "a field";
      return `corrected ${fieldName.replace(/_/g, " ")}`;
    }
    case "change_role":
      return "changed role";
    case "reassign_batches":
      return "reassigned batches";
    case "deactivate_user":
      return "deactivated a user";
    case "reactivate_user":
      return "reactivated a user";
    default:
      return entry.action.replace(/_/g, " ");
  }
}

function contextLine(entry: AuditLogEntry): string | null {
  const details = entry.details;
  const sessionName = field(details, "sessionName", "session_name") as string | undefined;
  const batchName = field(details, "batchName", "batch_name") as string | undefined;
  const targetName = field(details, "targetName", "target_name") as string | undefined;
  if (sessionName && batchName) return `${sessionName} · ${batchName}`;
  if (sessionName) return sessionName;
  if (batchName) return batchName;
  if (targetName) return targetName;
  return null;
}

function diffValues(entry: AuditLogEntry): { old: string; next: string } | null {
  const details = entry.details;
  if (!details) return null;

  if (entry.action === "create_correction" || entry.action === "change_role") {
    const old = field(details, "old", "old");
    const next = field(details, "new", "new");
    if (old === undefined && next === undefined) return null;
    return { old: old == null || old === "" ? "—" : String(old), next: next == null ? "—" : String(next) };
  }

  if (entry.action === "reassign_batches") {
    const old = field(details, "old", "old");
    const next = field(details, "newBatchIds", "new_batch_ids") ?? field(details, "new", "new");
    const oldStr = Array.isArray(old) ? old.join(", ") : old != null ? String(old) : "—";
    const nextStr = Array.isArray(next) ? next.join(", ") : next != null ? String(next) : "—";
    return { old: oldStr || "—", next: nextStr || "—" };
  }

  if (entry.action === "create_remark") {
    const old = field(details, "old", "old");
    const next = field(details, "new", "new");
    if (next == null) return null;
    return { old: old == null ? "—" : String(old), next: String(next) };
  }

  return null;
}

export default function HistoryPage() {
  const [entries, setEntries] = useState<AuditLogEntry[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [batchFilter, setBatchFilter] = useState("all");
  const [actionFilter, setActionFilter] = useState("all");
  const [personFilter, setPersonFilter] = useState("all");

  useEffect(() => {
    api.getHistory().then(setEntries).catch(() => toast.error("Failed to load history."));
    api.getBatches().then(setBatches).catch(() => toast.error("Failed to load batches."));
  }, []);

  const people = useMemo(() => {
    return Array.from(new Set(entries.map((e) => e.userName).filter((n): n is string => Boolean(n))));
  }, [entries]);

  const filtered = useMemo(() => {
    return entries.filter((e) => {
      if (actionFilter !== "all" && e.action !== actionFilter) return false;
      if (personFilter !== "all" && e.userName !== personFilter) return false;
      if (batchFilter !== "all") {
        const batchName = field(e.details, "batchName", "batch_name") as string | undefined;
        const batch = batches.find((b) => String(b.id) === batchFilter);
        if (!batch || batchName !== batch.name) return false;
      }
      return true;
    });
  }, [entries, actionFilter, personFilter, batchFilter, batches]);

  const groups = useMemo(() => {
    const byDay = new Map<string, AuditLogEntry[]>();
    const sorted = [...filtered].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    for (const entry of sorted) {
      const label = dayLabel(entry.createdAt);
      if (!byDay.has(label)) byDay.set(label, []);
      byDay.get(label)!.push(entry);
    }
    return Array.from(byDay.entries());
  }, [filtered]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Edit history</h1>
        <p className="text-sm text-muted-foreground">Every remark, correction, and user change, grouped by day.</p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Select value={batchFilter} onValueChange={setBatchFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="All batches" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All batches</SelectItem>
            {batches.map((b) => (
              <SelectItem key={b.id} value={String(b.id)}>
                {b.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={actionFilter} onValueChange={setActionFilter}>
          <SelectTrigger className="w-[190px]">
            <SelectValue placeholder="All change types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All change types</SelectItem>
            {ACTIONS.map((a) => (
              <SelectItem key={a} value={a}>
                {ACTION_LABELS[a]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={personFilter} onValueChange={setPersonFilter}>
          <SelectTrigger className="w-[170px]">
            <SelectValue placeholder="All people" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All people</SelectItem>
            {people.map((p) => (
              <SelectItem key={p} value={p}>
                {p}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {groups.length === 0 ? (
        <p className="text-sm text-muted-foreground">No history entries match these filters.</p>
      ) : (
        <div className="space-y-8">
          {groups.map(([label, dayEntries]) => (
            <div key={label} className="space-y-3">
              <h2 className="text-xs font-semibold tracking-wide text-muted-foreground">{label}</h2>
              <div className="space-y-2">
                {dayEntries.map((entry) => {
                  const diff = diffValues(entry);
                  const context = contextLine(entry);
                  return (
                    <div key={entry.id} className="flex items-start gap-3 rounded-lg border bg-card p-4">
                      <Avatar className="mt-0.5 h-8 w-8 shrink-0">
                        <AvatarFallback className="text-xs">{initials(entry.userName)}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-medium">{entry.userName ?? "Unknown user"}</span>
                          {entry.userRole && (
                            <Badge variant="secondary" className="text-[10px]">
                              {entry.userRole}
                            </Badge>
                          )}
                          <span className="text-sm text-muted-foreground">{describeAction(entry)}</span>
                        </div>
                        {context && <p className="text-xs text-muted-foreground">{context}</p>}
                        {diff && (
                          <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-xs">
                            <span className="rounded bg-rag-red/10 px-1.5 py-0.5 text-rag-red line-through">{diff.old}</span>
                            <span className="text-muted-foreground">→</span>
                            <span className="rounded bg-rag-green/10 px-1.5 py-0.5 text-rag-green">{diff.next}</span>
                          </div>
                        )}
                      </div>
                      <span className={cn("shrink-0 whitespace-nowrap text-xs text-muted-foreground")}>{timeLabel(entry.createdAt)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

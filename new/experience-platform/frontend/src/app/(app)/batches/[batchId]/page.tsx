"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { MetricCard } from "@/components/MetricCard";
import { RatingBadge } from "@/components/RatingBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn, formatDate } from "@/lib/utils";
import { useRole } from "@/hooks/useRole";
import { api } from "@/services/api";
import { ROLE_ORDER, type Batch, type RemarkType, type Role, type Session } from "@/types";

function formatDuration(minutes: number | null): string {
  if (minutes == null) return "—";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

const REMARK_FIELD: Record<RemarkType, keyof Pick<Session, "curriculumRemarks" | "experienceRemarks" | "additionalRemarks">> = {
  curriculum: "curriculumRemarks",
  experience: "experienceRemarks",
  additional: "additionalRemarks",
};

function RemarkCell({
  session,
  remarkType,
  token,
  onSaved,
}: {
  session: Session;
  remarkType: RemarkType;
  token?: string;
  onSaved: (sessionId: number, remarkType: RemarkType, body: string) => void;
}) {
  const [value, setValue] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const existing = session[REMARK_FIELD[remarkType]];

  if (existing) {
    return <span className="text-sm">{existing}</span>;
  }

  async function submit() {
    if (!value.trim()) return;
    setSubmitting(true);
    try {
      await api.createRemark(String(session.id), { remarkType, body: value.trim() }, token);
      onSaved(session.id, remarkType, value.trim());
      toast.success("Remark added.");
      setValue("");
    } catch {
      toast.error("Failed to add remark.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-w-[160px] items-center gap-1">
      <span className="text-muted-foreground">—</span>
      <Input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Add remark"
        className="h-7 text-xs"
        onKeyDown={(e) => {
          if (e.key === "Enter") submit();
        }}
      />
      <Button size="sm" variant="outline" className="h-7 px-2 text-xs" disabled={submitting || !value.trim()} onClick={submit}>
        Add
      </Button>
    </div>
  );
}

const PREVIEW_ROLES: Role[] = ["L1 Coordinator", "L2 Coordinator", "Learning Experience", "Curriculum Admin"];

export default function BatchDetailPage() {
  const { batchId } = useParams<{ batchId: string }>();
  const { data: authSession } = useSession();
  const { isAdmin } = useRole();
  const [batch, setBatch] = useState<Batch | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [viewingAs, setViewingAs] = useState<Role | null>(null);

  useEffect(() => {
    api.getBatch(batchId).then(setBatch).catch(() => toast.error("Failed to load batch."));
    api.getBatchSessions(batchId).then(setSessions).catch(() => toast.error("Failed to load batch sessions."));
  }, [batchId]);

  function handleRemarkSaved(sessionId: number, remarkType: RemarkType, body: string) {
    setSessions((prev) => prev.map((s) => (s.id === sessionId ? { ...s, [REMARK_FIELD[remarkType]]: body } : s)));
  }

  if (!batch) return <p className="text-sm text-muted-foreground">Loading batch...</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Batches / {batch.name}</p>
          <h1 className="text-2xl font-semibold">{batch.name}</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">View report</Button>
          <Link href="/history">
            <Button variant="outline">View edit history</Button>
          </Link>
        </div>
      </div>

      {isAdmin && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground">Viewing as:</span>
          {ROLE_ORDER.filter((r) => PREVIEW_ROLES.includes(r)).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setViewingAs((prev) => (prev === r ? null : r))}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                viewingAs === r
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-input bg-background text-muted-foreground hover:bg-accent"
              )}
            >
              {r}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard title="Avg Rating" value={batch.average.toFixed(1)} />
        <MetricCard title="Highest" value={batch.highest} />
        <MetricCard title="Lowest" value={batch.lowest} />
        <MetricCard title="Avg Last 3" value={batch.last3Average.toFixed(1)} />
      </div>

      <div className="flex items-center gap-4 text-sm">
        <span className="text-rag-red font-medium">{batch.ragDistribution.red} red</span>
        <span className="text-rag-amber font-medium">{batch.ragDistribution.amber} amber</span>
        <span className="text-rag-green font-medium">{batch.ragDistribution.green} green</span>
      </div>

      <Tabs defaultValue="log">
        <TabsList>
          <TabsTrigger value="log">Session log</TabsTrigger>
          <TabsTrigger value="pod">POD Connects</TabsTrigger>
        </TabsList>
        <TabsContent value="log">
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-xs uppercase text-muted-foreground">
                  <th className="whitespace-nowrap px-3 py-2">Date</th>
                  <th className="whitespace-nowrap px-3 py-2">Session</th>
                  <th className="whitespace-nowrap px-3 py-2">Host</th>
                  <th className="whitespace-nowrap px-3 py-2">Dur.</th>
                  <th className="whitespace-nowrap px-3 py-2">Rating</th>
                  <th className="whitespace-nowrap px-3 py-2">Curriculum remarks</th>
                  <th className="whitespace-nowrap px-3 py-2">Experience remarks</th>
                  <th className="whitespace-nowrap px-3 py-2">Additional remarks</th>
                </tr>
              </thead>
              <tbody>
                {sessions.length === 0 && (
                  <tr>
                    <td colSpan={8} className="h-24 text-center text-muted-foreground">
                      No sessions found.
                    </td>
                  </tr>
                )}
                {sessions.map((s) => (
                  <tr key={s.id} className="border-b last:border-0">
                    <td className="whitespace-nowrap px-3 py-2">{formatDate(s.sessionDate)}</td>
                    <td className="whitespace-nowrap px-3 py-2">{s.sessionName}</td>
                    <td className="whitespace-nowrap px-3 py-2">{s.hostName}</td>
                    <td className="whitespace-nowrap px-3 py-2">{formatDuration(s.durationMinutes)}</td>
                    <td className="whitespace-nowrap px-3 py-2">
                      <RatingBadge rating={s.rating} />
                    </td>
                    <td className="px-3 py-2">
                      <RemarkCell session={s} remarkType="curriculum" token={authSession?.backendToken} onSaved={handleRemarkSaved} />
                    </td>
                    <td className="px-3 py-2">
                      <RemarkCell session={s} remarkType="experience" token={authSession?.backendToken} onSaved={handleRemarkSaved} />
                    </td>
                    <td className="px-3 py-2">
                      <RemarkCell session={s} remarkType="additional" token={authSession?.backendToken} onSaved={handleRemarkSaved} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>
        <TabsContent value="pod">
          <div className="flex h-24 items-center justify-center rounded-lg border text-sm text-muted-foreground">
            No POD Connects recorded yet.
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

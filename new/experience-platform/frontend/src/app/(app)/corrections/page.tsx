"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn, formatDate } from "@/lib/utils";
import { api } from "@/services/api";
import type { Batch, Session } from "@/types";

interface RowEdits {
  sessionName: string;
  durationMinutes: string;
  rating: string;
}

function initialEdits(session: Session): RowEdits {
  return {
    sessionName: session.sessionName,
    durationMinutes: session.durationMinutes != null ? String(session.durationMinutes) : "",
    rating: session.rating ? String(session.rating) : "",
  };
}

export default function CorrectionsPage() {
  const { data: authSession } = useSession();
  const token = authSession?.backendToken;

  const [batches, setBatches] = useState<Batch[]>([]);
  const [batchId, setBatchId] = useState<string>("");
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loadingSessions, setLoadingSessions] = useState(false);
  const [edits, setEdits] = useState<Record<number, RowEdits>>({});
  const [saving, setSaving] = useState<Record<number, boolean>>({});

  useEffect(() => {
    api
      .getBatches()
      .then((data) => {
        setBatches(data);
        if (data.length > 0) setBatchId(String(data[0].id));
      })
      .catch(() => toast.error("Failed to load batches."));
  }, []);

  useEffect(() => {
    if (!batchId) {
      setSessions([]);
      return;
    }
    setLoadingSessions(true);
    api
      .getBatchSessions(batchId)
      .then((data) => {
        setSessions(data);
        const nextEdits: Record<number, RowEdits> = {};
        data.forEach((s) => {
          nextEdits[s.id] = initialEdits(s);
        });
        setEdits(nextEdits);
      })
      .catch(() => toast.error("Failed to load sessions for this batch."))
      .finally(() => setLoadingSessions(false));
  }, [batchId]);

  function updateEdit(sessionId: number, field: keyof RowEdits, value: string) {
    setEdits((prev) => ({ ...prev, [sessionId]: { ...prev[sessionId], [field]: value } }));
  }

  async function handleSave(session: Session) {
    if (!token) {
      toast.error("You must be signed in to save corrections.");
      return;
    }
    const rowEdits = edits[session.id];
    if (!rowEdits) return;

    const changes: { fieldName: string; newValue: string }[] = [];
    if (rowEdits.sessionName !== session.sessionName) {
      changes.push({ fieldName: "session_name", newValue: rowEdits.sessionName });
    }
    const originalDuration = session.durationMinutes != null ? String(session.durationMinutes) : "";
    if (rowEdits.durationMinutes !== originalDuration && rowEdits.durationMinutes !== "") {
      changes.push({ fieldName: "duration_minutes", newValue: rowEdits.durationMinutes });
    }
    const originalRating = session.rating ? String(session.rating) : "";
    if (rowEdits.rating !== originalRating && rowEdits.rating !== "") {
      changes.push({ fieldName: "rating", newValue: rowEdits.rating });
    }

    if (changes.length === 0) {
      toast.info("No changes to save.");
      return;
    }

    setSaving((prev) => ({ ...prev, [session.id]: true }));
    try {
      for (const change of changes) {
        await api.createCorrection(String(session.id), { fieldName: change.fieldName, newValue: change.newValue, reason: undefined }, token);
      }
      toast.success(`Saved ${changes.length} correction${changes.length > 1 ? "s" : ""} for ${session.sessionName}.`);
    } catch {
      toast.error(`Failed to save corrections for ${session.sessionName}.`);
    } finally {
      setSaving((prev) => ({ ...prev, [session.id]: false }));
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Data corrections</h1>
        <p className="text-sm text-muted-foreground">
          Select a batch, then edit session fields inline and save individual rows.
        </p>
      </div>

      <div className="max-w-xs">
        <Select value={batchId} onValueChange={setBatchId}>
          <SelectTrigger>
            <SelectValue placeholder="Select a batch" />
          </SelectTrigger>
          <SelectContent>
            {batches.map((b) => (
              <SelectItem key={b.id} value={String(b.id)}>
                {b.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {!batchId ? (
        <p className="text-sm text-muted-foreground">Choose a batch above to view and correct its sessions.</p>
      ) : loadingSessions ? (
        <p className="text-sm text-muted-foreground">Loading sessions…</p>
      ) : sessions.length === 0 ? (
        <p className="text-sm text-muted-foreground">No sessions found for this batch.</p>
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Session name</TableHead>
                <TableHead>Host</TableHead>
                <TableHead>Duration (min)</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sessions.map((session) => {
                const rowEdits = edits[session.id] ?? initialEdits(session);
                const hasRating = Boolean(session.rating);
                return (
                  <TableRow key={session.id}>
                    <TableCell className="whitespace-nowrap text-muted-foreground">{formatDate(session.sessionDate)}</TableCell>
                    <TableCell>
                      <Input
                        value={rowEdits.sessionName}
                        onChange={(e) => updateEdit(session.id, "sessionName", e.target.value)}
                        className="min-w-[180px]"
                      />
                    </TableCell>
                    <TableCell className="text-muted-foreground">{session.hostName ?? "—"}</TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        value={rowEdits.durationMinutes}
                        onChange={(e) => updateEdit(session.id, "durationMinutes", e.target.value)}
                        className="w-24"
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        step="0.1"
                        min={0}
                        max={5}
                        placeholder="No feedback"
                        value={rowEdits.rating}
                        onChange={(e) => updateEdit(session.id, "rating", e.target.value)}
                        className={cn("w-24", !hasRating && "border-destructive/60 placeholder:text-destructive/70")}
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" onClick={() => handleSave(session)} disabled={saving[session.id]} className="gap-1.5">
                        <Save className="h-3.5 w-3.5" />
                        {saving[session.id] ? "Saving…" : "Save"}
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

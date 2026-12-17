export type RAGStatus = "green" | "amber" | "red";

export type RagDistribution = { green: number; amber: number; red: number };

// Matches the backend's role strings exactly (app/models/user.py ROLE_NAMES) —
// no client-side slug translation, so this can be compared/displayed as-is.
export type Role = "L1 Coordinator" | "L2 Coordinator" | "Learning Experience" | "Curriculum Admin" | "Superadmin";

export const ROLE_ORDER: Role[] = ["L1 Coordinator", "L2 Coordinator", "Learning Experience", "Curriculum Admin", "Superadmin"];

export interface Batch {
  id: number;
  name: string;
  sessions: number;
  average: number;
  highest: number;
  lowest: number;
  last3Average: number;
  status: RAGStatus;
  ragDistribution: RagDistribution;
}

// The hosts list is one row per (host, batch) pair, matching the design.
export interface HostBatchRow {
  hostId: number;
  hostName: string;
  batchId: number;
  batchName: string;
  sessions: number;
  average: number;
  highest: number;
  lowest: number;
  last3Average: number;
  rag: RAGStatus;
  ragDistribution: RagDistribution;
}

// The host detail page aggregates across all of a host's batches.
export interface HostSummary {
  id: number;
  name: string;
  batches: number;
  sessions: number;
  average: number;
  highest: number;
  lowest: number;
  last3Average: number;
  rag: RAGStatus;
  ragDistribution: RagDistribution;
}

export interface Session {
  id: number;
  batchId: number;
  batchName: string | null;
  hostId: number;
  hostName: string | null;
  sessionDate: string;
  sessionNumber: number;
  sessionName: string;
  durationMinutes: number | null;
  rating: number;
  curriculumRemarks: string | null;
  experienceRemarks: string | null;
  additionalRemarks: string | null;
  createdAt: string;
  updatedAt: string;
}

export type RemarkType = "curriculum" | "experience" | "additional";

export interface Remark {
  id: number;
  sessionId: number;
  userId: number;
  remarkType: RemarkType;
  body: string;
  createdAt: string;
}

export interface Correction {
  id: number;
  sessionId: number;
  userId: number;
  fieldName: string;
  oldValue: string | null;
  newValue: string;
  reason: string | null;
  createdAt: string;
}

export interface AuditLogEntry {
  id: number;
  userId: number | null;
  userName: string | null;
  userRole: Role | null;
  action: string;
  entityType: string;
  entityId: number;
  details: Record<string, unknown> | null;
  createdAt: string;
}

export interface BatchRef {
  id: number;
  name: string;
}

export interface User {
  id: number;
  email: string;
  name: string;
  role: Role;
  isActive: boolean;
  assignedBatches: BatchRef[];
}

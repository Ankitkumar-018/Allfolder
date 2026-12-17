import type { Label, Project, Task } from '@/types';

export interface ExportBundle {
  version: 1;
  exportedAt: string;
  tasks: Task[];
  projects: Project[];
  labels: Label[];
}

export function buildExportBundle(
  tasks: Task[],
  projects: Project[],
  labels: Label[],
): ExportBundle {
  return { version: 1, exportedAt: new Date().toISOString(), tasks, projects, labels };
}

export function downloadJSON(bundle: ExportBundle, filename = 'flow-backup.json'): void {
  const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
  triggerDownload(blob, filename);
}

export function downloadCSV(tasks: Task[], filename = 'flow-tasks.csv'): void {
  const header = ['Title', 'Description', 'Priority', 'Due Date', 'Project', 'Completed'];
  const rows = tasks.map((t) => [
    csvEscape(t.title),
    csvEscape(t.description),
    String(t.priority),
    t.dueDate ?? '',
    t.projectId,
    String(t.completed),
  ]);
  const csv = [header, ...rows].map((row) => row.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  triggerDownload(blob, filename);
}

function csvEscape(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function parseImportBundle(json: string): ExportBundle {
  const parsed = JSON.parse(json);
  if (!parsed || !Array.isArray(parsed.tasks)) {
    throw new Error('Invalid backup file: missing tasks array');
  }
  return parsed as ExportBundle;
}

import { useRef, type ChangeEvent, type ReactNode } from 'react';
import { Download, Upload, LogOut } from 'lucide-react';
import { Switch } from '@/components/ui/Switch';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { useSettingsStore } from '@/store/settingsStore';
import { useTaskStore } from '@/store/taskStore';
import { useProjectStore } from '@/store/projectStore';
import { useLabelStore } from '@/store/labelStore';
import { useUserStore } from '@/store/userStore';
import {
  buildExportBundle,
  downloadCSV,
  downloadJSON,
  parseImportBundle,
} from '@/utils/exportImport';
import type { Priority, ThemeMode } from '@/types';
import { cn } from '@/utils/cn';

function SettingsSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-surface-dark-muted">
      <h3 className="mb-3 text-sm font-semibold text-zinc-700 dark:text-zinc-200">
        {title}
      </h3>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-zinc-600 dark:text-zinc-300">{label}</span>
      {children}
    </div>
  );
}

export function SettingsView() {
  const { settings, updateSettings } = useSettingsStore();
  const tasks = useTaskStore((s) => s.tasks);
  const projects = useProjectStore((s) => s.projects);
  const labels = useLabelStore((s) => s.labels);
  const createTask = useTaskStore((s) => s.createTask);
  const user = useUserStore((s) => s.user);
  const signOut = useUserStore((s) => s.signOut);
  const continueAsGuest = useUserStore((s) => s.continueAsGuest);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleImport(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const bundle = parseImportBundle(text);
    for (const task of bundle.tasks) {
      await createTask(task);
    }
    e.target.value = '';
  }

  return (
    <div className="space-y-4 p-4">
      <SettingsSection title="Account">
        <div className="flex items-center gap-3">
          <Avatar name={user.name} avatarUrl={user.avatarUrl} size={40} />
          <div className="flex-1">
            <p className="text-sm font-medium text-zinc-800 dark:text-zinc-100">
              {user.name}
            </p>
            <p className="text-xs text-zinc-400">
              {user.isAuthenticated ? user.email : 'Using Flow without an account'}
            </p>
          </div>
          {user.isAuthenticated ? (
            <Button size="sm" variant="secondary" onClick={signOut}>
              <LogOut className="h-3.5 w-3.5" /> Sign out
            </Button>
          ) : (
            <Button size="sm" variant="secondary" onClick={continueAsGuest}>
              Continue as guest
            </Button>
          )}
        </div>
      </SettingsSection>

      <SettingsSection title="Appearance">
        <Row label="Theme">
          <div className="flex gap-1 rounded-lg bg-zinc-100 p-0.5 dark:bg-zinc-800">
            {(['light', 'dark', 'system'] as ThemeMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => updateSettings({ theme: mode })}
                className={cn(
                  'rounded-md px-2.5 py-1 text-xs font-medium capitalize',
                  settings.theme === mode
                    ? 'bg-white text-zinc-800 shadow-sm dark:bg-zinc-700 dark:text-zinc-100'
                    : 'text-zinc-500',
                )}
              >
                {mode}
              </button>
            ))}
          </div>
        </Row>
        <Row label="Week starts on Monday">
          <Switch
            checked={settings.weekStartsOn === 1}
            onChange={(checked) => updateSettings({ weekStartsOn: checked ? 1 : 0 })}
          />
        </Row>
      </SettingsSection>

      <SettingsSection title="Tasks">
        <Row label="Default priority">
          <select
            value={settings.defaultPriority}
            onChange={(e) =>
              updateSettings({ defaultPriority: Number(e.target.value) as Priority })
            }
            className="rounded-md border border-zinc-200 bg-transparent px-2 py-1 text-xs dark:border-zinc-700"
          >
            {[1, 2, 3, 4].map((p) => (
              <option key={p} value={p}>
                Priority {p}
              </option>
            ))}
          </select>
        </Row>
      </SettingsSection>

      <SettingsSection title="Notifications">
        <Row label="Enable notifications">
          <Switch
            checked={settings.notifications.enabled}
            onChange={(enabled) =>
              updateSettings({ notifications: { ...settings.notifications, enabled } })
            }
          />
        </Row>
        <Row label="Notification sound">
          <Switch
            checked={settings.notifications.sound}
            onChange={(sound) =>
              updateSettings({ notifications: { ...settings.notifications, sound } })
            }
          />
        </Row>
        <Row label="Due date reminders">
          <Switch
            checked={settings.notifications.dueDateReminders}
            onChange={(dueDateReminders) =>
              updateSettings({
                notifications: { ...settings.notifications, dueDateReminders },
              })
            }
          />
        </Row>
        <Row label="Daily digest">
          <Switch
            checked={settings.notifications.dailyDigest}
            onChange={(dailyDigest) =>
              updateSettings({
                notifications: { ...settings.notifications, dailyDigest },
              })
            }
          />
        </Row>
      </SettingsSection>

      <SettingsSection title="Pomodoro">
        <Row label="Work minutes">
          <input
            type="number"
            value={settings.pomodoro.workMinutes}
            onChange={(e) =>
              updateSettings({
                pomodoro: { ...settings.pomodoro, workMinutes: Number(e.target.value) },
              })
            }
            className="w-16 rounded-md border border-zinc-200 bg-transparent px-2 py-1 text-xs dark:border-zinc-700"
          />
        </Row>
        <Row label="Short break minutes">
          <input
            type="number"
            value={settings.pomodoro.shortBreakMinutes}
            onChange={(e) =>
              updateSettings({
                pomodoro: {
                  ...settings.pomodoro,
                  shortBreakMinutes: Number(e.target.value),
                },
              })
            }
            className="w-16 rounded-md border border-zinc-200 bg-transparent px-2 py-1 text-xs dark:border-zinc-700"
          />
        </Row>
        <Row label="Long break minutes">
          <input
            type="number"
            value={settings.pomodoro.longBreakMinutes}
            onChange={(e) =>
              updateSettings({
                pomodoro: {
                  ...settings.pomodoro,
                  longBreakMinutes: Number(e.target.value),
                },
              })
            }
            className="w-16 rounded-md border border-zinc-200 bg-transparent px-2 py-1 text-xs dark:border-zinc-700"
          />
        </Row>
        <Row label="Auto-start next session">
          <Switch
            checked={settings.pomodoro.autoStartNext}
            onChange={(autoStartNext) =>
              updateSettings({ pomodoro: { ...settings.pomodoro, autoStartNext } })
            }
          />
        </Row>
      </SettingsSection>

      <SettingsSection title="Backup & data">
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => downloadJSON(buildExportBundle(tasks, projects, labels))}
          >
            <Download className="h-3.5 w-3.5" /> Export JSON
          </Button>
          <Button size="sm" variant="secondary" onClick={() => downloadCSV(tasks)}>
            <Download className="h-3.5 w-3.5" /> Export CSV
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-3.5 w-3.5" /> Import backup
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            hidden
            onChange={handleImport}
          />
        </div>
      </SettingsSection>
    </div>
  );
}

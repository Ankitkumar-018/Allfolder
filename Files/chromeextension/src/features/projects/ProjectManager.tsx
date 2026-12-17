import { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ColorPicker } from '@/components/ui/ColorPicker';
import { IconPicker } from '@/components/ui/IconPicker';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useProjectStore } from '@/store/projectStore';
import { useUIStore } from '@/store/uiStore';
import type { Project } from '@/types';

export function ProjectManager() {
  const allProjects = useProjectStore((s) => s.projects);
  const projects = useMemo(() => allProjects.filter((p) => !p.archived), [allProjects]);
  const createProject = useProjectStore((s) => s.createProject);
  const updateProject = useProjectStore((s) => s.updateProject);
  const deleteProject = useProjectStore((s) => s.deleteProject);
  const setView = useUIStore((s) => s.setView);
  const [name, setName] = useState('');
  const [pendingDelete, setPendingDelete] = useState<Project | null>(null);

  async function handleCreate() {
    const trimmed = name.trim();
    if (!trimmed) return;
    await createProject(trimmed, 'blue', 'Folder');
    setName('');
  }

  return (
    <div className="space-y-1">
      {projects.map((project) => (
        <div
          key={project.id}
          className="flex items-center gap-2 rounded-lg px-1.5 py-1.5 hover:bg-zinc-50 dark:hover:bg-zinc-900/60"
        >
          <IconPicker
            icon={project.icon}
            onChange={(icon) => updateProject(project.id, { icon })}
          />
          <ColorPicker
            color={project.color}
            onChange={(color) => updateProject(project.id, { color })}
          />
          <button
            type="button"
            onClick={() => setView({ type: 'project', projectId: project.id })}
            className="flex-1 truncate text-left text-sm text-zinc-700 dark:text-zinc-200"
          >
            {project.name}
          </button>
          {!project.isDefault && (
            <button
              type="button"
              onClick={() => setPendingDelete(project)}
              className="text-zinc-300 hover:text-red-500"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      ))}

      <div className="flex items-center gap-1.5 pt-1">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New project"
          className="h-8 text-xs"
          onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
        />
        <Button size="sm" onClick={handleCreate}>
          <Plus className="h-3.5 w-3.5" />
        </Button>
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete project?"
        description={
          pendingDelete
            ? `Tasks in "${pendingDelete.name}" will remain but lose their project.`
            : undefined
        }
        confirmLabel="Delete"
        danger
        onConfirm={() => {
          if (pendingDelete) deleteProject(pendingDelete.id);
          setPendingDelete(null);
        }}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}

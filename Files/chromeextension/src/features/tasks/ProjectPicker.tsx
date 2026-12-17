import { useMemo } from 'react';
import { Popover, PopoverItem } from '@/components/ui/Popover';
import { DynamicIcon } from '@/components/ui/DynamicIcon';
import { useProjectStore } from '@/store/projectStore';
import { PROJECT_COLOR_HEX } from '@/types';

interface ProjectPickerProps {
  projectId: string;
  onChange: (projectId: string) => void;
}

export function ProjectPicker({ projectId, onChange }: ProjectPickerProps) {
  const allProjects = useProjectStore((s) => s.projects);
  const projects = useMemo(() => allProjects.filter((p) => !p.archived), [allProjects]);
  const current = projects.find((p) => p.id === projectId);

  return (
    <Popover
      trigger={({ toggle }) => (
        <button
          type="button"
          onClick={toggle}
          className="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          {current ? (
            <DynamicIcon
              name={current.icon}
              style={{ color: PROJECT_COLOR_HEX[current.color] }}
            />
          ) : (
            <DynamicIcon name="Folder" />
          )}
          {current?.name ?? 'No project'}
        </button>
      )}
    >
      {(close) => (
        <>
          {projects.map((p) => (
            <PopoverItem
              key={p.id}
              onClick={() => {
                onChange(p.id);
                close();
              }}
            >
              <DynamicIcon name={p.icon} style={{ color: PROJECT_COLOR_HEX[p.color] }} />
              {p.name}
            </PopoverItem>
          ))}
        </>
      )}
    </Popover>
  );
}

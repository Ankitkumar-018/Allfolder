import { useMemo } from 'react';
import { useTaskStore } from '@/store/taskStore';
import { useProjectStore } from '@/store/projectStore';
import { useLabelStore } from '@/store/labelStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useFilterStore } from '@/store/filterStore';
import { useUIStore } from '@/store/uiStore';
import { matchesBuiltInFilter } from '@/utils/taskFilters';
import { searchTasks } from '@/utils/search';
import type { Task } from '@/types';

export function useVisibleTasks(): { tasks: Task[]; title: string } {
  const tasks = useTaskStore((s) => s.tasks);
  const projects = useProjectStore((s) => s.projects);
  const labels = useLabelStore((s) => s.labels);
  const customFilters = useFilterStore((s) => s.customFilters);
  const weekStartsOn = useSettingsStore((s) => s.settings.weekStartsOn);
  const view = useUIStore((s) => s.view);
  const searchQuery = useUIStore((s) => s.searchQuery);

  return useMemo(() => {
    const nonArchived = tasks.filter((t) => !t.archived);
    let filtered: Task[] = nonArchived;
    let title = 'All Tasks';

    switch (view.type) {
      case 'dashboard':
        filtered = nonArchived.filter((t) => !t.completed);
        title = 'Dashboard';
        break;
      case 'project': {
        const project = projects.find((p) => p.id === view.projectId);
        filtered = nonArchived.filter((t) => t.projectId === view.projectId);
        title = project?.name ?? 'Project';
        break;
      }
      case 'label': {
        const label = labels.find((l) => l.id === view.labelId);
        filtered = nonArchived.filter((t) => t.labelIds.includes(view.labelId));
        title = label ? `#${label.name}` : 'Label';
        break;
      }
      case 'filter':
        filtered = nonArchived.filter((t) =>
          matchesBuiltInFilter(t, view.filterId, weekStartsOn),
        );
        title = view.filterId.replace('-', ' ');
        break;
      case 'custom-filter': {
        const filter = customFilters.find((f) => f.id === view.filterId);
        title = filter?.name ?? 'Filter';
        filtered = nonArchived.filter((t) => {
          if (!filter) return false;
          const projectMatch =
            filter.projectIds.length === 0 || filter.projectIds.includes(t.projectId);
          const labelMatch =
            filter.labelIds.length === 0 ||
            filter.labelIds.some((id) => t.labelIds.includes(id));
          const priorityMatch =
            filter.priorities.length === 0 || filter.priorities.includes(t.priority);
          return projectMatch && labelMatch && priorityMatch;
        });
        break;
      }
      default:
        filtered = nonArchived;
    }

    if (searchQuery.trim()) {
      const projectsById = new Map(projects.map((p) => [p.id, p]));
      const labelsById = new Map(labels.map((l) => [l.id, l]));
      filtered = searchTasks(nonArchived, searchQuery, { projectsById, labelsById });
      title = `Search: “${searchQuery}”`;
    }

    const sorted = [...filtered].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return a.order - b.order;
    });

    return { tasks: sorted, title };
  }, [tasks, projects, labels, customFilters, weekStartsOn, view, searchQuery]);
}

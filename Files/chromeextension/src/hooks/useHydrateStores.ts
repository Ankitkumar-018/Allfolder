import { useEffect, useState } from 'react';
import { useTaskStore } from '@/store/taskStore';
import { useProjectStore } from '@/store/projectStore';
import { useLabelStore } from '@/store/labelStore';
import { useWorkspaceStore } from '@/store/workspaceStore';
import { useFilterStore } from '@/store/filterStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useUserStore } from '@/store/userStore';
import { usePomodoroStore } from '@/store/pomodoroStore';

/** Boots every store from chrome.storage.local once when an entry point mounts. */
export function useHydrateStores(): boolean {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    Promise.all([
      useWorkspaceStore.getState().hydrate(),
      useProjectStore.getState().hydrate(),
      useLabelStore.getState().hydrate(),
      useTaskStore.getState().hydrate(),
      useFilterStore.getState().hydrate(),
      useSettingsStore.getState().hydrate(),
      useUserStore.getState().hydrate(),
      usePomodoroStore.getState().hydrate(),
    ]).then(() => setReady(true));
  }, []);

  return ready;
}

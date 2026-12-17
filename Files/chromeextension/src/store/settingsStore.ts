import { create } from 'zustand';
import { DEFAULT_SETTINGS, type Settings } from '@/types';
import {
  loadSettings,
  saveSettings,
  subscribeSettings,
} from '@/services/settingsService';
import { applyTheme } from '@/utils/theme';

interface SettingsState {
  settings: Settings;
  hydrated: boolean;
  hydrate: () => Promise<void>;
  updateSettings: (patch: Partial<Settings>) => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: DEFAULT_SETTINGS,
  hydrated: false,

  hydrate: async () => {
    const settings = await loadSettings();
    set({ settings, hydrated: true });
    applyTheme(settings.theme);
    subscribeSettings((settings) => {
      set({ settings });
      applyTheme(settings.theme);
    });
  },

  updateSettings: async (patch) => {
    const next = { ...get().settings, ...patch };
    set({ settings: next });
    applyTheme(next.theme);
    await saveSettings(next);
  },
}));

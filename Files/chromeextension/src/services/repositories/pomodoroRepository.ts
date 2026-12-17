import { createCollection } from '../storage/createCollection';
import { STORAGE_KEYS } from '../storage/keys';
import type { PomodoroSession } from '@/types';

export const pomodoroRepository = createCollection<PomodoroSession>(
  STORAGE_KEYS.pomodoroSessions,
);

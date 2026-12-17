import { createCollection } from '../storage/createCollection';
import { STORAGE_KEYS } from '../storage/keys';
import type { Task } from '@/types';

export const taskRepository = createCollection<Task>(STORAGE_KEYS.tasks);

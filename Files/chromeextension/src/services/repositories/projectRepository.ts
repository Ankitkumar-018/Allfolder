import { createCollection } from '../storage/createCollection';
import { STORAGE_KEYS } from '../storage/keys';
import type { Project } from '@/types';

export const projectRepository = createCollection<Project>(STORAGE_KEYS.projects);

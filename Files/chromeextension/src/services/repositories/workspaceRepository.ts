import { createCollection } from '../storage/createCollection';
import { STORAGE_KEYS } from '../storage/keys';
import type { Workspace } from '@/types';

export const workspaceRepository = createCollection<Workspace>(STORAGE_KEYS.workspaces);

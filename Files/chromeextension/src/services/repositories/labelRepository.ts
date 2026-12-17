import { createCollection } from '../storage/createCollection';
import { STORAGE_KEYS } from '../storage/keys';
import type { Label } from '@/types';

export const labelRepository = createCollection<Label>(STORAGE_KEYS.labels);

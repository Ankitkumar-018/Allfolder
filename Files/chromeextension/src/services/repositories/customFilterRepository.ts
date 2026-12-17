import { createCollection } from '../storage/createCollection';
import { STORAGE_KEYS } from '../storage/keys';
import type { CustomFilter } from '@/types';

export const customFilterRepository = createCollection<CustomFilter>(
  STORAGE_KEYS.customFilters,
);

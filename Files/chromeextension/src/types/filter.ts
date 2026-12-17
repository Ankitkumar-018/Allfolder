export type BuiltInFilterId =
  | 'today'
  | 'tomorrow'
  | 'this-week'
  | 'high-priority'
  | 'completed'
  | 'pending'
  | 'overdue'
  | 'favorites'
  | 'pinned';

export interface CustomFilter {
  id: string;
  name: string;
  color: string;
  projectIds: string[];
  labelIds: string[];
  priorities: number[];
  createdAt: string;
}

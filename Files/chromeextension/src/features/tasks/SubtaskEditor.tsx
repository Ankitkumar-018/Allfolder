import { useState, type KeyboardEvent } from 'react';
import { Plus, X } from 'lucide-react';
import type { Subtask } from '@/types';
import { createId } from '@/utils/id';
import { cn } from '@/utils/cn';

interface SubtaskEditorProps {
  subtasks: Subtask[];
  onChange: (subtasks: Subtask[]) => void;
}

export function SubtaskEditor({ subtasks, onChange }: SubtaskEditorProps) {
  const [title, setTitle] = useState('');

  function addSubtask() {
    const trimmed = title.trim();
    if (!trimmed) return;
    onChange([
      ...subtasks,
      { id: createId(), title: trimmed, completed: false, order: subtasks.length },
    ]);
    setTitle('');
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSubtask();
    }
  }

  return (
    <div className="space-y-1.5">
      {subtasks.map((subtask) => (
        <div key={subtask.id} className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={subtask.completed}
            onChange={() =>
              onChange(
                subtasks.map((s) =>
                  s.id === subtask.id ? { ...s, completed: !s.completed } : s,
                ),
              )
            }
            className="h-3.5 w-3.5 accent-brand-600"
          />
          <span
            className={cn(
              'flex-1 text-sm text-zinc-700 dark:text-zinc-200',
              subtask.completed && 'text-zinc-400 line-through',
            )}
          >
            {subtask.title}
          </span>
          <button
            type="button"
            onClick={() => onChange(subtasks.filter((s) => s.id !== subtask.id))}
            className="text-zinc-300 hover:text-red-500"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
      <div className="flex items-center gap-2">
        <Plus className="h-3.5 w-3.5 text-zinc-400" />
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={addSubtask}
          placeholder="Add subtask"
          className="flex-1 bg-transparent text-sm text-zinc-700 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-200"
        />
      </div>
    </div>
  );
}

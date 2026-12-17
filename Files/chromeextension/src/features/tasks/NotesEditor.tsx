import { useState } from 'react';
import { Eye, Pencil } from 'lucide-react';
import { Textarea } from '@/components/ui/Textarea';
import { renderMarkdown } from '@/utils/markdown';

interface NotesEditorProps {
  notes: string;
  onChange: (notes: string) => void;
}

export function NotesEditor({ notes, onChange }: NotesEditorProps) {
  const [preview, setPreview] = useState(false);

  return (
    <div className="rounded-lg border border-zinc-200 dark:border-zinc-800">
      <div className="flex items-center justify-between border-b border-zinc-100 px-2.5 py-1.5 dark:border-zinc-800">
        <span className="text-xs font-medium text-zinc-500">Notes</span>
        <button
          type="button"
          onClick={() => setPreview((v) => !v)}
          className="flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
        >
          {preview ? <Pencil className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
          {preview ? 'Edit' : 'Preview'}
        </button>
      </div>
      {preview ? (
        <div
          className="prose prose-sm max-w-none px-2.5 py-2 text-zinc-700 dark:text-zinc-200 [&_ul]:list-disc [&_ul]:pl-5 [&_a]:text-brand-600"
          dangerouslySetInnerHTML={{ __html: renderMarkdown(notes || '_No notes yet_') }}
        />
      ) : (
        <Textarea
          value={notes}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Add notes… supports **bold**, *italic*, `code`, - lists, [links](url)"
          rows={4}
          className="px-2.5 py-2"
        />
      )}
    </div>
  );
}

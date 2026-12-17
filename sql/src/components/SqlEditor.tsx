import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import { Compartment, EditorState, Prec } from '@codemirror/state';
import { EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter, drawSelection, placeholder } from '@codemirror/view';
import { defaultKeymap, history, historyKeymap, indentMore, indentLess } from '@codemirror/commands';
import { sql, SQLite } from '@codemirror/lang-sql';
import { autocompletion, closeBrackets, closeBracketsKeymap, completionKeymap } from '@codemirror/autocomplete';
import { bracketMatching, defaultHighlightStyle, indentOnInput, syntaxHighlighting } from '@codemirror/language';
import { oneDark } from '@codemirror/theme-one-dark';
import type { Theme } from '@/lib/theme';

export interface SqlEditorHandle {
  focus: () => void;
  getValue: () => string;
}

interface Props {
  value: string;
  onChange: (value: string) => void;
  onRun: () => void;
  theme: Theme;
  /** table name -> column names, used for autocomplete */
  schema: Record<string, string[]>;
  /** Defaults to SQL. */
  ariaLabel?: string;
  readOnly?: boolean;
}

const lightTheme = EditorView.theme(
  {
    '&': { backgroundColor: 'transparent', color: '#0f172a' },
    '.cm-content': { caretColor: '#4f46e5' },
    '.cm-gutters': { backgroundColor: 'transparent', color: '#94a3b8', border: 'none' },
    '.cm-activeLine': { backgroundColor: '#eef2ff80' },
    '.cm-activeLineGutter': { backgroundColor: '#eef2ff', color: '#4338ca' },
    '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': { backgroundColor: '#c7d2fe' },
    '.cm-tooltip': { border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden' },
  },
  { dark: false },
);

const darkTheme = EditorView.theme(
  {
    '&': { backgroundColor: 'transparent' },
    '.cm-gutters': { backgroundColor: 'transparent', color: '#64748b', border: 'none' },
    '.cm-activeLine': { backgroundColor: '#ffffff0a' },
    '.cm-activeLineGutter': { backgroundColor: '#ffffff10' },
  },
  { dark: true },
);

const baseTheme = EditorView.theme({
  '&': { height: '100%', fontSize: '13.5px' },
  '.cm-scroller': { fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace", lineHeight: '1.6' },
  '&.cm-focused': { outline: 'none' },
  '.cm-content': { padding: '8px 0' },
});

function themeExtensions(theme: Theme) {
  return theme === 'dark' ? [oneDark, darkTheme] : [lightTheme, syntaxHighlighting(defaultHighlightStyle, { fallback: true })];
}

function languageExtension(schema: Record<string, string[]>) {
  return sql({ dialect: SQLite, schema, upperCaseKeywords: true });
}

export const SqlEditor = forwardRef<SqlEditorHandle, Props>(function SqlEditor({ value, onChange, onRun, theme, schema, ariaLabel, readOnly }, ref) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const themeComp = useRef(new Compartment());
  const langComp = useRef(new Compartment());
  const onChangeRef = useRef(onChange);
  const onRunRef = useRef(onRun);
  onChangeRef.current = onChange;
  onRunRef.current = onRun;

  useImperativeHandle(ref, () => ({
    focus: () => view.current?.focus(),
    getValue: () => view.current?.state.doc.toString() ?? '',
  }));

  useEffect(() => {
    if (!host.current) return;
    // Tab indents; Escape releases the Tab key once so keyboard users can leave the editor.
    let tabReleased = false;
    const state = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        highlightActiveLine(),
        drawSelection(),
        history(),
        indentOnInput(),
        bracketMatching(),
        closeBrackets(),
        autocompletion({ activateOnTyping: true }),
        placeholder('-- Write SQL here, then press Run (Ctrl/Cmd + Enter)'),
        EditorState.tabSize.of(2),
        EditorView.lineWrapping,
        EditorView.contentAttributes.of({ 'aria-label': ariaLabel ?? 'SQL editor', 'aria-multiline': 'true' }),
        EditorState.readOnly.of(Boolean(readOnly)),
        Prec.highest(
          keymap.of([
            { key: 'Mod-Enter', run: () => { onRunRef.current(); return true; } },
            { key: 'Escape', run: () => { tabReleased = true; return false; } },
            { key: 'Tab', run: (v) => { if (tabReleased) { tabReleased = false; return false; } return indentMore(v); } },
            { key: 'Shift-Tab', run: (v) => { if (tabReleased) { tabReleased = false; return false; } return indentLess(v); } },
          ]),
        ),
        keymap.of([...closeBracketsKeymap, ...completionKeymap, ...historyKeymap, ...defaultKeymap]),
        langComp.current.of(languageExtension(schema)),
        themeComp.current.of(themeExtensions(theme)),
        baseTheme,
        EditorView.updateListener.of((u) => {
          if (u.docChanged) onChangeRef.current(u.state.doc.toString());
        }),
      ],
    });
    const v = new EditorView({ state, parent: host.current });
    view.current = v;
    return () => {
      v.destroy();
      view.current = null;
    };
    // The editor is created once; props are synchronised by the effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // External value changes (load example, reset query).
  useEffect(() => {
    const v = view.current;
    if (!v) return;
    const current = v.state.doc.toString();
    if (current !== value) v.dispatch({ changes: { from: 0, to: current.length, insert: value } });
  }, [value]);

  useEffect(() => {
    view.current?.dispatch({ effects: themeComp.current.reconfigure(themeExtensions(theme)) });
  }, [theme]);

  const schemaKey = JSON.stringify(schema);
  useEffect(() => {
    view.current?.dispatch({ effects: langComp.current.reconfigure(languageExtension(schema)) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schemaKey]);

  return <div ref={host} className="h-full min-h-0 w-full overflow-hidden" data-testid="sql-editor" />;
});

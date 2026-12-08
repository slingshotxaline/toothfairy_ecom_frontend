'use client';
import { useEffect, useRef } from 'react';

const TOOLS = [
  { label: 'B', title: 'Bold', cmd: 'bold', cls: 'font-bold' },
  { label: 'I', title: 'Italic', cmd: 'italic', cls: 'italic' },
  { label: 'U', title: 'Underline', cmd: 'underline', cls: 'underline' },
  { sep: true },
  { label: 'Title', title: 'Big title', cmd: 'formatBlock', arg: 'h2' },
  { label: 'Subtitle', title: 'Small title', cmd: 'formatBlock', arg: 'h3' },
  { label: 'Text', title: 'Normal paragraph', cmd: 'formatBlock', arg: 'p' },
  { sep: true },
  { label: '• List', title: 'Bullet list', cmd: 'insertUnorderedList' },
  { label: '1. List', title: 'Numbered list', cmd: 'insertOrderedList' },
  { label: 'Quote', title: 'Quote', cmd: 'formatBlock', arg: 'blockquote' },
  { sep: true },
  { label: 'Link', title: 'Add link', link: true },
  { label: 'Clear', title: 'Remove formatting', cmd: 'removeFormat' },
];

export default function RichTextEditor({ value, onChange, placeholder = 'Describe this piece: fabric, fit, care, story…' }) {
  const ref = useRef(null);

  useEffect(() => { document.execCommand('defaultParagraphSeparator', false, 'p'); }, []);

  // Keep the editor in sync when the value changes from outside (e.g. editing an existing product).
  useEffect(() => {
    const el = ref.current;
    if (el && el.innerHTML !== (value || '')) el.innerHTML = value || '';
  }, [value]);

  const emit = () => {
    const el = ref.current;
    let html = el.innerHTML;
    if (el.textContent.trim() === '' && !html.includes('<li')) html = '';
    onChange(html);
  };

  const run = (t) => {
    ref.current.focus();
    if (t.link) {
      const url = prompt('Link address (https://…)');
      if (url) document.execCommand('createLink', false, url);
    } else {
      document.execCommand(t.cmd, false, t.arg ? `<${t.arg}>` : undefined);
    }
    emit();
  };

  return (
    <div className="border border-line bg-bg focus-within:border-accent">
      <div className="flex flex-wrap items-center gap-1 border-b border-line bg-surface p-2" role="toolbar" aria-label="Text formatting">
        {TOOLS.map((t, i) =>
          t.sep ? (
            <span key={i} className="mx-1 h-5 w-px bg-line" />
          ) : (
            <button
              key={t.label}
              type="button"
              title={t.title}
              onMouseDown={(e) => e.preventDefault()} // keep the text selection
              onClick={() => run(t)}
              className={`min-w-[34px] rounded px-2.5 py-1.5 text-xs hover:bg-line ${t.cls || ''}`}
            >
              {t.label}
            </button>
          ),
        )}
      </div>
      <div
        ref={ref}
        className="rte rich min-h-[180px] max-h-[420px] overflow-y-auto px-4 py-3"
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label="Description"
        data-placeholder={placeholder}
        onInput={emit}
        onBlur={emit}
        onPaste={(e) => {
          e.preventDefault(); // paste as plain text so no messy formatting comes in
          document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
        }}
      />
    </div>
  );
}
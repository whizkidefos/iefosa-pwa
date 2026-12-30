'use client';

import { useRef, useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { ContentPreview } from '@/components/admin/content-preview';
import { Bold, Italic, Heading2, Heading3, Link2, List, Quote, Code, Image } from 'lucide-react';

interface Action {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  before: string;
  after?: string;
  placeholder?: string;
  line?: boolean;
}

const actions: Action[] = [
  { icon: Bold, label: 'Bold', before: '**', after: '**', placeholder: 'bold text' },
  { icon: Italic, label: 'Italic', before: '*', after: '*', placeholder: 'italic text' },
  { icon: Heading2, label: 'Heading', before: '## ', line: true, placeholder: 'Heading' },
  { icon: Heading3, label: 'Subheading', before: '### ', line: true, placeholder: 'Subheading' },
  { icon: Link2, label: 'Link', before: '[', after: '](https://)', placeholder: 'link text' },
  { icon: List, label: 'List', before: '- ', line: true, placeholder: 'List item' },
  { icon: Quote, label: 'Quote', before: '> ', line: true, placeholder: 'Quote' },
  { icon: Code, label: 'Code', before: '`', after: '`', placeholder: 'code' },
  { icon: Image, label: 'Image', before: '![', after: '](https://)', placeholder: 'alt text' },
];

export function MarkdownEditor({ id, label, value, onChange, rows = 12, maxLength, required }: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  maxLength?: number;
  required?: boolean;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [showPreview, setShowPreview] = useState(false);

  const apply = (action: Action) => {
    const el = ref.current;
    if (!el) return;
    const { selectionStart: start, selectionEnd: end } = el;
    const selected = value.slice(start, end) || action.placeholder || '';
    let next: string;
    let cursor: number;
    if (action.line) {
      const lineStart = value.lastIndexOf('\n', start - 1) + 1;
      next = value.slice(0, lineStart) + action.before + value.slice(lineStart);
      cursor = lineStart + action.before.length + selected.length;
    } else {
      next = value.slice(0, start) + action.before + selected + (action.after || '') + value.slice(end);
      cursor = start + action.before.length + selected.length;
    }
    onChange(next);
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(cursor, cursor); });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <Label htmlFor={id}>{label}</Label>
        <Button type="button" variant="ghost" size="sm" onClick={() => setShowPreview(!showPreview)}>{showPreview ? 'Hide preview' : 'Preview'}</Button>
      </div>
      <div className="rounded-md border border-input overflow-hidden">
        <div role="toolbar" aria-label="Formatting" className="flex flex-wrap gap-0.5 border-b bg-muted/40 p-1">
          {actions.map((action) => (
            <Button key={action.label} type="button" variant="ghost" size="icon" className="h-8 w-8" title={action.label} aria-label={action.label} onClick={() => apply(action)}>
              <action.icon className="h-4 w-4" />
            </Button>
          ))}
        </div>
        <Textarea ref={ref} id={id} required={required} rows={rows} maxLength={maxLength} value={value} onChange={(event) => onChange(event.target.value)} className="rounded-none border-0 focus-visible:ring-0 font-mono" />
      </div>
      {showPreview && <div className="mt-2"><ContentPreview content={value} type="markdown" /></div>}
    </div>
  );
}

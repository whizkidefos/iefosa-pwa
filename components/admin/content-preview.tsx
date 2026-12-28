'use client';

import { marked } from 'marked';

export function ContentPreview({ content, type }: { content: string; type: 'html' | 'markdown' }) {
  const html = type === 'markdown' ? marked.parse(content, { async: false }) : content;
  const document = `<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src https:; style-src 'unsafe-inline'"><style>body{font-family:system-ui,sans-serif;padding:1rem;line-height:1.7;overflow-wrap:anywhere}img{max-width:100%;height:auto}pre{overflow:auto;background:#eee;padding:1rem}</style></head><body>${html}</body></html>`;
  return <div><p className="text-sm text-muted-foreground mb-2">Content preview. Scripts, forms and embedded frames are disabled; published content is sanitized.</p><iframe title="Article content preview" sandbox="" referrerPolicy="no-referrer" srcDoc={document} className="w-full min-h-96 rounded-lg border bg-white" /></div>;
}

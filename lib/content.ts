import sanitizeHtml from 'sanitize-html';
import { marked } from 'marked';

export function renderContent(content: string, type: 'html' | 'markdown' = 'html'): string {
  const html = type === 'markdown' ? marked.parse(content, { async: false }) : content;
  return sanitizeHtml(html, {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img', 'h1', 'h2'],
    allowedAttributes: {
      a: ['href', 'title'],
      img: ['src', 'alt', 'width', 'height', 'loading'],
      code: ['class'],
      pre: ['class'],
      span: ['class'],
    },
    allowedSchemes: ['http', 'https', 'mailto'],
    allowProtocolRelative: false,
  });
}

import { ImageResponse } from 'next/og';
import { createElement } from 'react';

export async function GET(_request: Request, { params }: { params: Promise<{ size: string }> }) {
  const { size } = await params;
  if (!['192', '512'].includes(size)) return new Response('Not found', { status: 404 });
  const pixels = Number(size);
  return new ImageResponse(createElement('div', {
    style: { width: '100%', height: '100%', background: '#09090b', color: '#60a5fa', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: pixels * 0.5, fontWeight: 700 },
  }, 'E'), { width: pixels, height: pixels, headers: { 'Cache-Control': 'public, max-age=86400' } });
}

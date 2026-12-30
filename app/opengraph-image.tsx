import { ImageResponse } from 'next/og';

export const runtime = 'nodejs';
export const alt = 'Efosa Igbinehi — AI & Software Engineer';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          background: '#0d0b09',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          color: '#f2ede4',
          padding: '64px',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 14,
              background: '#f2ede4',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#0d0b09',
              fontSize: 30,
              fontWeight: 800,
            }}
          >
            E
          </div>
          <div style={{ display: 'flex', fontSize: 28, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase' }}>
            Efosa<span style={{ color: '#ff4d1c' }}>/</span>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 30, fontWeight: 600, color: '#a39e93', textTransform: 'uppercase', letterSpacing: 4, marginBottom: 16 }}>
            AI &amp; Software Engineer
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', fontSize: 88, fontWeight: 800, lineHeight: 0.95, letterSpacing: -3, textTransform: 'uppercase' }}>
            <span>Software that ships</span>
            <span>&amp; wins work<span style={{ color: '#ff4d1c' }}>.</span></span>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 24, color: '#a39e93', textTransform: 'uppercase', letterSpacing: 3 }}>
          <span>Manchester, UK — working worldwide</span>
          <span style={{ color: '#ff4d1c' }}>iefosa.me</span>
        </div>
      </div>
    ),
    { ...size }
  );
}

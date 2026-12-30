import { ImageResponse } from 'next/og';

export const runtime = 'nodejs';
export const size = {
  width: 180,
  height: 180,
};
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#0d0b09',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ color: '#f2ede4', fontSize: 110, fontWeight: 800, fontFamily: 'sans-serif', letterSpacing: -6 }}>EI</div>
        <div
          style={{
            position: 'absolute',
            right: 26,
            top: 10,
            bottom: 10,
            width: 14,
            background: '#ff4d1c',
            transform: 'rotate(24deg)',
          }}
        />
      </div>
    ),
    { ...size }
  );
}

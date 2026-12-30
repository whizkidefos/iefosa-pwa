import { ImageResponse } from 'next/og';

export const runtime = 'nodejs';
export const size = {
  width: 32,
  height: 32,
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
          borderRadius: 7,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ color: '#f2ede4', fontSize: 20, fontWeight: 800, fontFamily: 'sans-serif' }}>E</div>
        <div
          style={{
            position: 'absolute',
            right: 6,
            top: 2,
            bottom: 2,
            width: 3,
            background: '#ff4d1c',
            transform: 'rotate(24deg)',
          }}
        />
      </div>
    ),
    { ...size }
  );
}

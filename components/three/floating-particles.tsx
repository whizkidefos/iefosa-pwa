"use client";

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useTheme } from 'next-themes';

// Ember sparks drifting upward — warm monochrome field.
export function FloatingParticles() {
  const pointsRef = useRef<THREE.Points>(null);
  const { theme } = useTheme();
  const count = 140;

  const { positions, seeds } = useMemo(() => {
    const rand = (n: number) => { const x = Math.sin(n) * 43758.5453; return x - Math.floor(x); };
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rand(i * 3 + 1) - 0.5) * 10;
      positions[i * 3 + 1] = (rand(i * 3 + 2) - 0.5) * 6;
      positions[i * 3 + 2] = (rand(i * 3 + 3) - 0.5) * 4;
      seeds[i] = rand(i * 7 + 4);
    }
    return { positions, seeds };
  }, []);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const time = state.clock.getElapsedTime();
    const attr = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < count; i++) {
      const speed = 0.15 + seeds[i] * 0.3;
      let y = positions[i * 3 + 1] + ((time * speed) % 6);
      if (y > 3) y -= 6;
      attr.setY(i, y);
      attr.setX(i, positions[i * 3] + Math.sin(time * 0.5 + seeds[i] * 12) * 0.3);
    }
    attr.needsUpdate = true;
    pointsRef.current.rotation.y = time * 0.02;
  });

  const color = theme === 'dark' ? '#ff6b2c' : '#d93a0e';

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions.slice(), 3]} />
      </bufferGeometry>
      <pointsMaterial color={color} size={0.045} transparent opacity={0.75} sizeAttenuation depthWrite={false} />
    </points>
  );
}

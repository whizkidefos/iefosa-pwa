"use client";

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import { useTheme } from 'next-themes';
import * as THREE from 'three';

// The slashed-diamond mark as a monolith: a charcoal plate cut by an ember
// slash, lit with a warm rim — slow, sculptural, editorial.
export function FloatingMolecule() {
  const groupRef = useRef<THREE.Group>(null);
  const slashRef = useRef<THREE.MeshStandardMaterial>(null);
  const { theme } = useTheme();

  const ember = theme === 'dark' ? '#ff4d1c' : '#d93a0e';
  const plate = theme === 'dark' ? '#1b1713' : '#e5ded4';

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = time * 0.06;
      groupRef.current.rotation.z = Math.PI / 4 + Math.sin(time * 0.15) * 0.02;
    }
    if (slashRef.current) {
      // Ember breathes — a slow fade rather than a pulse
      slashRef.current.emissiveIntensity = 0.9 + Math.sin(time * 0.5) * 0.25;
    }
  });

  return (
    <>
      <ambientLight intensity={0.25} />
      {/* Cold key from the left, warm rim from behind-right */}
      <directionalLight position={[-5, 4, 4]} intensity={0.35} color={theme === 'dark' ? '#efe6da' : '#8a7d6e'} />
      <pointLight position={[4, -2, -3]} intensity={2} color={ember} />

      <Float speed={1} rotationIntensity={0.1} floatIntensity={0.4}>
        <group ref={groupRef} rotation={[0.15, 0, Math.PI / 4]} position={[1.6, 0, 0]}>
          {/* Diamond plate — a flattened octahedron reads as a raised lozenge */}
          <mesh scale={[1, 1, 0.22]}>
            <octahedronGeometry args={[1.9, 0]} />
            <meshStandardMaterial color={plate} roughness={0.35} metalness={0.85} />
          </mesh>
          {/* The slash — a thin ember bar through the plate */}
          <mesh rotation={[0, 0, -0.42]} position={[0.05, 0, 0.3]}>
            <boxGeometry args={[0.16, 3.4, 0.1]} />
            <meshStandardMaterial
              ref={slashRef}
              color={ember}
              emissive={ember}
              emissiveIntensity={0.9}
              roughness={0.4}
              metalness={0.2}
            />
          </mesh>
        </group>
      </Float>
    </>
  );
}

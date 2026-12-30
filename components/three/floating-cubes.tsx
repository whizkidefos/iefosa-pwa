"use client";

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import { useTheme } from 'next-themes';
import * as THREE from 'three';

// Slashed-diamond wireframe — echoes the brand mark, with ember satellite nodes.
export function FloatingCubes() {
  const groupRef = useRef<THREE.Group>(null);
  const orbitRef = useRef<THREE.Group>(null);
  const { theme } = useTheme();

  const ember = theme === 'dark' ? '#ff4d1c' : '#d93a0e';
  const paper = theme === 'dark' ? '#e8e0d4' : '#3d332a';

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = time * 0.25;
      groupRef.current.rotation.x = Math.sin(time * 0.3) * 0.15;
    }
    if (orbitRef.current) orbitRef.current.rotation.y = -time * 0.5;
  });

  return (
    <>
      <ambientLight intensity={0.6} />
      <pointLight position={[6, 6, 6]} intensity={0.6} />
      <Float speed={2} rotationIntensity={0.4} floatIntensity={1.2}>
        <group ref={groupRef}>
          {/* Octahedron — the diamond silhouette */}
          <mesh>
            <octahedronGeometry args={[1.6, 0]} />
            <meshBasicMaterial color={paper} wireframe transparent opacity={0.35} />
          </mesh>
          {/* Inner ember core */}
          <mesh>
            <octahedronGeometry args={[0.7, 0]} />
            <meshStandardMaterial color={ember} emissive={ember} emissiveIntensity={0.4} roughness={0.3} metalness={0.6} />
          </mesh>
        </group>
      </Float>
      {/* Orbiting satellite nodes */}
      <group ref={orbitRef}>
        {[0, 1, 2].map((i) => {
          const angle = (i / 3) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(angle) * 2.6, Math.sin(angle) * 0.4, Math.sin(angle) * 2.6]}>
              <sphereGeometry args={[0.09, 16, 16]} />
              <meshBasicMaterial color={ember} transparent opacity={0.9} />
            </mesh>
          );
        })}
      </group>
    </>
  );
}

"use client";

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import { useTheme } from 'next-themes';
import * as THREE from 'three';

// Orbital rings around an ember core — engineered "systems" feel.
export function FloatingMolecule() {
  const ringsRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const { theme } = useTheme();

  const ember = theme === 'dark' ? '#ff4d1c' : '#d93a0e';
  const paper = theme === 'dark' ? '#e8e0d4' : '#3d332a';

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (ringsRef.current) {
      ringsRef.current.rotation.y = time * 0.08;
      ringsRef.current.rotation.x = Math.PI / 6;
    }
    if (coreRef.current) {
      const pulse = 1 + Math.sin(time * 0.8) * 0.02;
      coreRef.current.scale.setScalar(pulse);
    }
  });

  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[6, 6, 6]} intensity={0.4} />
      <Float speed={1.2} rotationIntensity={0.15} floatIntensity={0.5}>
        <group>
          {/* Ember core */}
          <mesh ref={coreRef}>
            <icosahedronGeometry args={[0.45, 1]} />
            <meshStandardMaterial color={ember} emissive={ember} emissiveIntensity={0.2} roughness={0.35} metalness={0.6} transparent opacity={0.85} />
          </mesh>
          {/* Tilted orbital rings */}
          <group ref={ringsRef}>
            {[1.3, 1.7, 2.1].map((radius, i) => (
              <mesh key={i} rotation={[Math.PI / 2 + i * 0.25, 0, i * 0.4]}>
                <torusGeometry args={[radius, 0.008, 8, 96]} />
                <meshBasicMaterial color={i === 1 ? ember : paper} transparent opacity={i === 1 ? 0.35 : 0.15} />
              </mesh>
            ))}
            {/* Nodes riding the outer ring */}
            {[0, 1, 2].map((i) => {
              const angle = (i / 3) * Math.PI * 2;
              return (
                <mesh key={`node-${i}`} position={[Math.cos(angle) * 2.1, 0, Math.sin(angle) * 2.1]}>
                  <sphereGeometry args={[0.045, 12, 12]} />
                  <meshBasicMaterial color={ember} transparent opacity={0.5} />
                </mesh>
              );
            })}
          </group>
        </group>
      </Float>
    </>
  );
}

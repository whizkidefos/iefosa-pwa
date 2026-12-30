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
      ringsRef.current.rotation.y = time * 0.3;
      ringsRef.current.rotation.x = Math.sin(time * 0.4) * 0.2 + Math.PI / 6;
    }
    if (coreRef.current) {
      const pulse = 1 + Math.sin(time * 1.6) * 0.06;
      coreRef.current.scale.setScalar(pulse);
    }
  });

  return (
    <>
      <ambientLight intensity={0.6} />
      <pointLight position={[6, 6, 6]} intensity={0.7} />
      <Float speed={2.5} rotationIntensity={0.3} floatIntensity={1}>
        <group>
          {/* Ember core */}
          <mesh ref={coreRef}>
            <icosahedronGeometry args={[0.55, 1]} />
            <meshStandardMaterial color={ember} emissive={ember} emissiveIntensity={0.5} roughness={0.25} metalness={0.7} />
          </mesh>
          {/* Tilted orbital rings */}
          <group ref={ringsRef}>
            {[1.3, 1.7, 2.1].map((radius, i) => (
              <mesh key={i} rotation={[Math.PI / 2 + i * 0.35, 0, i * 0.6]}>
                <torusGeometry args={[radius, 0.012, 8, 96]} />
                <meshBasicMaterial color={i === 1 ? ember : paper} transparent opacity={i === 1 ? 0.7 : 0.3} />
              </mesh>
            ))}
            {/* Nodes riding the outer ring */}
            {[0, 1, 2, 3].map((i) => {
              const angle = (i / 4) * Math.PI * 2;
              return (
                <mesh key={`node-${i}`} position={[Math.cos(angle) * 2.1, 0, Math.sin(angle) * 2.1]}>
                  <sphereGeometry args={[0.06, 12, 12]} />
                  <meshBasicMaterial color={ember} transparent opacity={0.85} />
                </mesh>
              );
            })}
          </group>
        </group>
      </Float>
    </>
  );
}

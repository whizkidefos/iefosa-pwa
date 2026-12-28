'use client';

import dynamic from 'next/dynamic';
import { Component, ReactNode, useSyncExternalStore } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Canvas } from '@react-three/fiber';

const Blob = dynamic(() => import('./morphing-blob').then((module) => module.MorphingBlob), { ssr: false });
const Particles = dynamic(() => import('./floating-particles').then((module) => module.FloatingParticles), { ssr: false });
const Cubes = dynamic(() => import('./floating-cubes').then((module) => module.FloatingCubes), { ssr: false });
const Molecule = dynamic(() => import('./floating-molecule').then((module) => module.FloatingMolecule), { ssr: false });

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

const subscribe = () => () => {};

export function DecorativeScene({ variant }: { variant: 'blob' | 'particles' | 'cubes' | 'molecule' }) {
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const reducedMotion = useReducedMotion();
  if (!mounted || reducedMotion) return null;
  const Object = { blob: Blob, particles: Particles, cubes: Cubes, molecule: Molecule }[variant];
  return (
    <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
      <SceneBoundary>
        <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, variant === 'blob' ? 10 : 5], fov: 45 }} fallback={<div />}>
          <Object />
        </Canvas>
      </SceneBoundary>
    </div>
  );
}

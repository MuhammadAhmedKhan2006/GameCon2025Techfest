import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { motion } from 'framer-motion';
import * as THREE from 'three';
import type { Racer } from './GlobalSyncGame';

interface RacerMesh {
  racer: Racer;
}

function RacerGhost({ racer }: RacerMesh) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame(() => {
    if (meshRef.current) {
      // Position on circular track
      const angle = (racer.position / 100) * Math.PI * 2;
      const radius = 8;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      
      meshRef.current.position.set(x, racer.isPlayer ? 0.5 : 0.3, z);
      meshRef.current.rotation.y = angle + Math.PI / 2;
      
      // Pulse effect
      const scale = racer.isPlayer ? 0.5 : 0.3;
      meshRef.current.scale.setScalar(scale + Math.sin(Date.now() * 0.005) * 0.05);
    }
  });

  return (
    <group>
      <mesh ref={meshRef}>
        <boxGeometry args={[0.5, 0.8, 0.3]} />
        <meshStandardMaterial
          color={racer.color}
          emissive={racer.color}
          emissiveIntensity={racer.isPlayer ? 1.0 : 0.6}
          transparent
          opacity={racer.isPlayer ? 1.0 : 0.7}
        />
      </mesh>
      {racer.isPlayer && (
        <mesh position={[0, 1, 0]}>
          <sphereGeometry args={[0.2, 16, 16]} />
          <meshBasicMaterial color="#ffffff" />
          <pointLight color="#ffffff" intensity={2} distance={3} />
        </mesh>
      )}
    </group>
  );
}

function Track({ isLeading }: { isLeading: boolean }) {
  const trackRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (trackRef.current) {
      trackRef.current.rotation.y = state.clock.elapsedTime * 0.1;
    }
  });

  return (
    <group ref={trackRef}>
      {/* Main circular track */}
      {[6, 7, 8, 9, 10].map((radius, i) => (
        <mesh key={i} rotation={[Math.PI / 2, 0, 0]} position={[0, -0.5, 0]}>
          <ringGeometry args={[radius - 0.1, radius + 0.1, 64]} />
          <meshBasicMaterial
            color={isLeading && i === 2 ? '#ffd700' : '#00d4ff'}
            transparent
            opacity={i === 2 ? 0.8 : 0.3}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}

      {/* Track segments with glow */}
      {[...Array(32)].map((_, i) => {
        const angle = (i / 32) * Math.PI * 2;
        const radius = 8;
        return (
          <mesh
            key={i}
            position={[
              Math.cos(angle) * radius,
              -0.4,
              Math.sin(angle) * radius,
            ]}
            rotation={[0, angle, 0]}
          >
            <boxGeometry args={[0.3, 0.1, 1.5]} />
            <meshBasicMaterial
              color={isLeading ? '#ffd700' : '#b24bf3'}
              transparent
              opacity={0.6}
            />
          </mesh>
        );
      })}

      {/* Center platform */}
      <mesh position={[0, -0.5, 0]}>
        <cylinderGeometry args={[5, 5, 0.2, 32]} />
        <meshStandardMaterial
          color="#1a1a2e"
          emissive="#b24bf3"
          emissiveIntensity={0.3}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* Spectator holograms */}
      {[...Array(12)].map((_, i) => {
        const angle = (i / 12) * Math.PI * 2;
        const radius = 12;
        return (
          <mesh
            key={`spectator-${i}`}
            position={[
              Math.cos(angle) * radius,
              1,
              Math.sin(angle) * radius,
            ]}
            rotation={[0, angle + Math.PI, 0]}
          >
            <boxGeometry args={[0.5, 1.5, 0.2]} />
            <meshBasicMaterial
              color={['#ff2e97', '#00fff9', '#39ff14'][i % 3]}
              transparent
              opacity={0.4}
            />
          </mesh>
        );
      })}
    </group>
  );
}

function TargetOrbs({ targets, onHit, onMiss }: {
  targets: { id: string; lane: number; timestamp: number }[];
  onHit: (id: string, timing: number) => void;
  onMiss: () => void;
}) {
  return (
    <>
      {targets.map((target) => {
        const elapsed = (Date.now() - target.timestamp) / 1000;
        const progress = elapsed / 2; // 2 seconds to reach hit zone
        
        return (
          <TargetOrb
            key={target.id}
            target={target}
            progress={progress}
            onHit={onHit}
            onMiss={onMiss}
          />
        );
      })}
    </>
  );
}

function TargetOrb({ target, progress, onHit, onMiss }: {
  target: { id: string; lane: number; timestamp: number };
  progress: number;
  onHit: (id: string, timing: number) => void;
  onMiss: () => void;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame(() => {
    if (meshRef.current && progress < 1) {
      const angle = (target.lane / 5) * Math.PI * 2;
      const radius = 8 + (1 - progress) * 5;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      
      meshRef.current.position.set(x, 0, z);
      
      // Check if missed
      if (progress > 1) {
        onMiss();
      }
    }
  });

  const handleClick = () => {
    const timing = Math.abs(progress - 0.9); // Perfect timing at 0.9
    onHit(target.id, timing);
  };

  return (
    <mesh ref={meshRef} onClick={handleClick}>
      <sphereGeometry args={[0.4, 16, 16]} />
      <meshStandardMaterial
        color="#00fff9"
        emissive="#00fff9"
        emissiveIntensity={0.8}
        transparent
        opacity={0.9}
      />
      <pointLight color="#00fff9" intensity={2} distance={3} />
    </mesh>
  );
}

interface RaceTrackProps {
  racers: Racer[];
  targets: { id: string; lane: number; timestamp: number }[];
  onHit: (targetId: string, timing: number) => void;
  onMiss: () => void;
  isLeading: boolean;
}

export default function RaceTrack({ racers, targets, onHit, onMiss, isLeading }: RaceTrackProps) {
  return (
    <motion.div
      className="w-full h-full"
      animate={{
        filter: isLeading ? 'brightness(1.2) saturate(1.3)' : 'brightness(1) saturate(1)',
      }}
      transition={{ duration: 0.5 }}
    >
      <Canvas
        camera={{ position: [0, 15, 15], fov: 60 }}
        gl={{ alpha: true, antialias: true }}
      >
        <color attach="background" args={['#0a0a1e']} />
        <fog attach="fog" args={['#0a0a1e', 15, 40]} />

        <ambientLight intensity={0.3} />
        <pointLight position={[0, 10, 0]} intensity={1} color="#b24bf3" />
        <pointLight position={[10, 5, 10]} intensity={0.5} color="#00d4ff" />
        <pointLight position={[-10, 5, -10]} intensity={0.5} color="#ff2e97" />

        <Track isLeading={isLeading} />
        
        {racers.map((racer) => (
          <RacerGhost key={racer.id} racer={racer} />
        ))}

        <TargetOrbs targets={targets} onHit={onHit} onMiss={onMiss} />
      </Canvas>
    </motion.div>
  );
}

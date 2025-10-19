import { useRef, useEffect, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { motion } from 'framer-motion';
import * as THREE from 'three';
import type { Target } from './ReflexDuelGame';

interface OrbProps {
  target: Target;
  onClick: (id: string, position: { x: number; y: number }) => void;
}

function Orb({ target, onClick }: OrbProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [screenPos, setScreenPos] = useState({ x: 0, y: 0 });

  useFrame(({ camera }) => {
    if (meshRef.current) {
      // Calculate position
      const x = Math.cos(target.angle) * target.distance;
      const z = Math.sin(target.angle) * target.distance;
      meshRef.current.position.set(x, 0, z);

      // Pulse effect
      const scale = 0.3 + Math.sin(Date.now() * 0.01) * 0.05;
      meshRef.current.scale.setScalar(scale);

      // Get screen position for click detection
      const vector = new THREE.Vector3(x, 0, z);
      vector.project(camera);
      setScreenPos({
        x: (vector.x * 0.5 + 0.5) * window.innerWidth,
        y: (-(vector.y * 0.5) + 0.5) * window.innerHeight,
      });
    }
  });

  const handleClick = (e: any) => {
    e.stopPropagation();
    onClick(target.id, screenPos);
  };

  return (
    <mesh ref={meshRef} onClick={handleClick}>
      <sphereGeometry args={[1, 32, 32]} />
      <meshStandardMaterial
        color={target.color}
        emissive={target.color}
        emissiveIntensity={0.8}
        transparent
        opacity={0.9}
      />
      <pointLight color={target.color} intensity={3} distance={5} />
    </mesh>
  );
}

function Arena() {
  const ringRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (ringRef.current) {
      ringRef.current.rotation.y = state.clock.elapsedTime * 0.2;
    }
  });

  return (
    <group ref={ringRef}>
      {/* Circular arena rings */}
      {[1, 2, 3, 4, 5].map((i) => (
        <mesh key={i} rotation={[Math.PI / 2, 0, 0]} position={[0, -0.5, 0]}>
          <ringGeometry args={[i - 0.05, i + 0.05, 64]} />
          <meshBasicMaterial
            color={i === 1 ? '#00ff00' : '#00d4ff'}
            transparent
            opacity={i === 1 ? 0.8 : 0.3}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}

      {/* Center platform */}
      <mesh position={[0, -0.5, 0]}>
        <cylinderGeometry args={[0.8, 0.8, 0.1, 32]} />
        <meshStandardMaterial
          color="#1a1a2e"
          emissive="#00d4ff"
          emissiveIntensity={0.3}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* Vertical light beams */}
      {[0, 1, 2, 3].map((i) => {
        const angle = (i * Math.PI) / 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(angle) * 5, 2, Math.sin(angle) * 5]}
            rotation={[0, 0, 0]}
          >
            <cylinderGeometry args={[0.05, 0.05, 8, 8]} />
            <meshBasicMaterial
              color="#00d4ff"
              transparent
              opacity={0.3}
            />
          </mesh>
        );
      })}
    </group>
  );
}

function ParticleField() {
  const particlesRef = useRef<THREE.Points>(null);
  const positions = useRef<Float32Array>();

  if (!positions.current) {
    const particleCount = 100; // Reduced from 200 for better performance
    positions.current = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions.current[i * 3] = (Math.random() - 0.5) * 20;
      positions.current[i * 3 + 1] = (Math.random() - 0.5) * 20;
      positions.current[i * 3 + 2] = (Math.random() - 0.5) * 20;
    }
  }

  useFrame((state) => {
    if (particlesRef.current) {
      particlesRef.current.rotation.y = state.clock.elapsedTime * 0.05;
    }
  });

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.current.length / 3}
          array={positions.current}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.05}
        color="#00d4ff"
        transparent
        opacity={0.6}
        sizeAttenuation
      />
    </points>
  );
}

interface RhythmArenaProps {
  targets: Target[];
  onHit: (targetId: string, position: { x: number; y: number }) => void;
  onMiss: () => void;
  slowMotion: boolean;
}

export default function RhythmArena({ targets, onHit, onMiss, slowMotion }: RhythmArenaProps) {
  const canvasRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      // Check if click missed all targets
      const clickedOnTarget = targets.some(() => {
        const distance = Math.sqrt(
          Math.pow(e.clientX - window.innerWidth / 2, 2) +
          Math.pow(e.clientY - window.innerHeight / 2, 2)
        );
        return distance < 100; // Rough approximation
      });

      if (!clickedOnTarget) {
        onMiss();
      }
    };

    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, [targets, onMiss]);

  return (
    <motion.div
      ref={canvasRef}
      className="w-full h-full"
      animate={{
        filter: slowMotion ? 'brightness(2) saturate(0)' : 'brightness(1) saturate(1)',
      }}
      transition={{ duration: 0.5 }}
    >
      <Canvas
        camera={{ position: [0, 8, 8], fov: 60 }}
        gl={{ alpha: true, antialias: true }}
      >
        <color attach="background" args={['#0a0a1e']} />
        <fog attach="fog" args={['#0a0a1e', 10, 30]} />

        <ambientLight intensity={0.3} />
        <pointLight position={[0, 10, 0]} intensity={1} color="#00d4ff" />
        <pointLight position={[10, 5, 10]} intensity={0.5} color="#b24bf3" />
        <pointLight position={[-10, 5, -10]} intensity={0.5} color="#ff2e97" />

        <Arena />
        <ParticleField />

        {/* Render targets */}
        {targets.map((target) => (
          <Orb key={target.id} target={target} onClick={onHit} />
        ))}
      </Canvas>
    </motion.div>
  );
}

import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function FloatingOrbs() {
  const orbsRef = useRef<THREE.Group>(null);
  
  const orbs = useMemo(() => {
    const orbData = [];
    const colors = [0x00d4ff, 0xb24bf3, 0xff2e97, 0x00fff9, 0x39ff14];
    
    for (let i = 0; i < 8; i++) {
      orbData.push({
        position: [
          (Math.random() - 0.5) * 20,
          (Math.random() - 0.5) * 15,
          (Math.random() - 0.5) * 10 - 5,
        ] as [number, number, number],
        color: colors[i % colors.length],
        scale: Math.random() * 0.5 + 0.5,
        speed: Math.random() * 0.5 + 0.3,
      });
    }
    return orbData;
  }, []);

  useFrame((state) => {
    if (orbsRef.current) {
      orbsRef.current.rotation.y = state.clock.elapsedTime * 0.05;
      
      orbsRef.current.children.forEach((child, i) => {
        const orb = orbs[i];
        child.position.y += Math.sin(state.clock.elapsedTime * orb.speed + i) * 0.01;
        child.position.x += Math.cos(state.clock.elapsedTime * orb.speed * 0.5 + i) * 0.005;
      });
    }
  });

  return (
    <group ref={orbsRef}>
      {orbs.map((orb, i) => (
        <mesh key={i} position={orb.position}>
          <sphereGeometry args={[orb.scale, 32, 32]} />
          <meshStandardMaterial
            color={orb.color}
            emissive={orb.color}
            emissiveIntensity={0.5}
            transparent
            opacity={0.6}
          />
          <pointLight color={orb.color} intensity={2} distance={5} />
        </mesh>
      ))}
    </group>
  );
}

function GridPlane() {
  const gridRef = useRef<THREE.GridHelper>(null);

  useFrame((state) => {
    if (gridRef.current) {
      gridRef.current.position.z = ((state.clock.elapsedTime * 2) % 10) - 5;
    }
  });

  return (
    <>
      <gridHelper ref={gridRef} args={[50, 50, 0x00d4ff, 0x1a1a2e]} position={[0, -5, 0]} />
      <gridHelper args={[50, 50, 0xb24bf3, 0x1a1a2e]} position={[0, -5, -10]} />
    </>
  );
}

export default function Background3D() {
  return (
    <div className="fixed inset-0 -z-10">
      <Canvas
        camera={{ position: [0, 0, 10], fov: 75 }}
        gl={{ alpha: true, antialias: true }}
      >
        <color attach="background" args={['#0a0a1e']} />
        <fog attach="fog" args={['#0a0a1e', 10, 50]} />
        
        <ambientLight intensity={0.2} />
        <pointLight position={[10, 10, 10]} intensity={1} color="#00d4ff" />
        <pointLight position={[-10, -10, -10]} intensity={1} color="#b24bf3" />
        
        <FloatingOrbs />
        <GridPlane />
      </Canvas>
    </div>
  );
}

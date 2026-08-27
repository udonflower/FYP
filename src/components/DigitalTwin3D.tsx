import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import * as THREE from 'three';

interface SensorProps {
  position: [number, number, number];
  name: string;
  type: string;
  value: string;
  status: 'normal' | 'warning' | 'critical';
}

const SensorMarker = ({ position, name, type, value, status }: SensorProps) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const [hovered, setHover] = useState(false);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.5;
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 2 + position[0]) * 0.2;
    }
    if (ringRef.current) {
      ringRef.current.rotation.x = Math.PI / 2;
      ringRef.current.rotation.z = -state.clock.elapsedTime * 0.8;
      ringRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 2 + position[0]) * 0.2;
    }
  });

  const color = status === 'normal' ? '#10b981' : status === 'warning' ? '#f59e0b' : '#ef4444';

  const renderModel = () => {
    if (name.includes('HVAC')) {
      return (
        <group>
          <mesh position={[0, -0.2, 0]}>
            <boxGeometry args={[1.2, 0.8, 1.2]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
          <mesh position={[-0.3, 0.25, 0]}>
            <cylinderGeometry args={[0.3, 0.3, 0.2, 16]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          <mesh position={[0.3, 0.25, 0]}>
            <cylinderGeometry args={[0.3, 0.3, 0.2, 16]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          <mesh position={[0, 0, 0.61]}>
             <planeGeometry args={[0.8, 0.4]} />
             <meshBasicMaterial color={color} transparent opacity={hovered ? 0.9 : 0.5} />
          </mesh>
        </group>
      );
    } else if (name.includes('Server Rack')) {
      return (
        <group>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.8, 2, 1]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          {/* blinking lights */}
          <mesh position={[0, 0.8, 0.51]}>
            <planeGeometry args={[0.6, 0.1]} />
            <meshBasicMaterial color={color} />
          </mesh>
          <mesh position={[0, 0.5, 0.51]}>
            <planeGeometry args={[0.6, 0.1]} />
            <meshBasicMaterial color="#38bdf8" />
          </mesh>
          <mesh position={[0, 0.2, 0.51]}>
            <planeGeometry args={[0.6, 0.1]} />
            <meshBasicMaterial color="#38bdf8" />
          </mesh>
        </group>
      );
    } else if (name.includes('Air Quality')) {
      return (
        <group>
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[0.4, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0, -0.05, 0]}>
            <cylinderGeometry args={[0.4, 0.4, 0.1, 16]} />
            <meshStandardMaterial color="#cbd5e1" />
          </mesh>
          <mesh position={[0, 0.1, 0.35]}>
            <sphereGeometry args={[0.08, 8, 8]} />
            <meshBasicMaterial color={color} />
          </mesh>
        </group>
      );
    } else if (name.includes('Water Pipe Valve')) {
      return (
        <group>
          <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.2, 0.2, 2, 16]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 0.4, 16]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.3, 0.05, 8, 24]} />
            <meshStandardMaterial color="#ef4444" />
          </mesh>
          <mesh position={[0, 0, 0]}>
             <boxGeometry args={[0.6, 0.6, 0.6]} />
             <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.2} />
          </mesh>
        </group>
      );
    }
    return (
      <mesh>
        <octahedronGeometry args={[0.5, 0]} />
        <meshStandardMaterial color={color} wireframe={hovered} emissive={color} emissiveIntensity={hovered ? 0.8 : 0.2} />
      </mesh>
    );
  };

  return (
    <group position={[position[0], 0, position[2]]}>
      {/* Sensor Core */}
      <group
        ref={meshRef}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHover(true);
        }}
        onPointerOut={() => setHover(false)}
      >
        {renderModel()}
      </group>
      
      {/* Rotating Ring */}
      <mesh ref={ringRef}>
        <torusGeometry args={[0.8, 0.02, 16, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0.4} />
      </mesh>

      {/* Vertical Data Beam */}
      <mesh position={[0, position[1] / 2, 0]}>
        <cylinderGeometry args={[0.05, 0.05, position[1], 8]} />
        <meshBasicMaterial color={color} transparent opacity={0.15} />
      </mesh>
      
      {hovered && (
        <Html position={[0, position[1] + 1, 0]} center zIndexRange={[100, 0]}>
          <div className="bg-slate-900/90 border border-slate-700 p-3 rounded-lg shadow-xl backdrop-blur-md whitespace-nowrap pointer-events-none transform -translate-y-full">
            <div className="text-xs font-bold text-white mb-1">{name}</div>
            <div className="text-[10px] text-slate-400 font-mono mb-2">{type}</div>
            <div className={`text-xs font-bold font-mono ${status === 'normal' ? 'text-emerald-400' : status === 'warning' ? 'text-amber-400' : 'text-red-400'}`}>
              {value}
            </div>
          </div>
        </Html>
      )}
    </group>
  );
};

const BuildingStructure = () => {
  const beamRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (beamRef.current) {
      beamRef.current.position.y = 4.5 + Math.sin(state.clock.elapsedTime * 1.5) * 3;
      beamRef.current.scale.y = 1 + Math.sin(state.clock.elapsedTime * 3) * 0.2;
    }
  });

  return (
    <group>
      {/* Decorative Base Ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[14.5, 15, 64]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.3} side={THREE.DoubleSide} />
      </mesh>

      {/* Ground Floor Base */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]} receiveShadow>
        <planeGeometry args={[14, 14]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>

      {/* Floors (Levels 1, 2, 3) */}
      {[1, 2, 3].map((floor) => (
        <group key={`floor-${floor}`} position={[0, floor * 3, 0]}>
          <mesh receiveShadow castShadow>
            <boxGeometry args={[12, 0.2, 12]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          {/* Floor Edge Glow */}
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[12.2, 0.05, 12.2]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.1} wireframe />
          </mesh>
        </group>
      ))}

      {/* Corner Columns */}
      {[-5.8, 5.8].map((x) =>
        [-5.8, 5.8].map((z) => (
          <mesh key={`col-${x}-${z}`} position={[x, 4.5, z]} castShadow>
            <boxGeometry args={[0.4, 9, 0.4]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
        ))
      )}

      {/* Glass Facades */}
      {/* Front */}
      <mesh position={[0, 4.5, 6]} castShadow receiveShadow>
        <boxGeometry args={[12, 9, 0.1]} />
        <meshPhysicalMaterial color="#38bdf8" transmission={0.7} opacity={1} transparent roughness={0.1} metalness={0.1} />
      </mesh>
      {/* Back */}
      <mesh position={[0, 4.5, -6]} castShadow receiveShadow>
        <boxGeometry args={[12, 9, 0.1]} />
        <meshPhysicalMaterial color="#38bdf8" transmission={0.7} opacity={1} transparent roughness={0.1} metalness={0.1} />
      </mesh>
      {/* Left */}
      <mesh position={[-6, 4.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.1, 9, 12]} />
        <meshPhysicalMaterial color="#38bdf8" transmission={0.7} opacity={1} transparent roughness={0.1} metalness={0.1} />
      </mesh>
      {/* Right */}
      <mesh position={[6, 4.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.1, 9, 12]} />
        <meshPhysicalMaterial color="#38bdf8" transmission={0.7} opacity={1} transparent roughness={0.1} metalness={0.1} />
      </mesh>

      {/* Internal Core (Elevator shaft/Stairs) */}
      <mesh position={[0, 4.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[3, 9, 3]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>

      {/* Scanning Core Data Beam */}
      <mesh ref={beamRef} position={[0, 4.5, 0]}>
        <boxGeometry args={[3.2, 0.2, 3.2]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.4} />
      </mesh>

      {/* Roof Decorations / Antennas */}
      <group position={[0, 9.1, 0]}>
        {/* Helipad */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
          <circleGeometry args={[2.5, 32]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          <ringGeometry args={[2, 2.2, 32]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.6} />
        </mesh>
        
        {/* Antenna 1 */}
        <mesh position={[-4, 1, -4]} castShadow>
          <cylinderGeometry args={[0.1, 0.1, 2, 8]} />
          <meshStandardMaterial color="#475569" />
        </mesh>
        <mesh position={[-4, 2.1, -4]}>
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshBasicMaterial color="#ef4444" />
        </mesh>

        {/* Antenna 2 */}
        <mesh position={[4, 0.5, -4]} castShadow>
          <cylinderGeometry args={[0.05, 0.05, 1, 8]} />
          <meshStandardMaterial color="#475569" />
        </mesh>
      </group>
    </group>
  );
};

export const DigitalTwin3D = () => {
  const sensors: SensorProps[] = [
    { position: [-4, 1.5, -4], name: 'HVAC Unit A', type: 'Temperature', value: '24°C', status: 'normal' }, // Level 1
    { position: [4, 1.5, -3], name: 'Server Rack 1', type: 'Heat Dissipation', value: '38°C', status: 'warning' }, // Level 1
    { position: [0, 4.5, 4], name: 'Air Quality Sensor', type: 'CO2 Level', value: '450 ppm', status: 'normal' }, // Level 2
    { position: [-3, 7.5, 3], name: 'Water Pipe Valve', type: 'Pressure', value: '110 PSI', status: 'critical' }, // Level 3
  ];

  return (
    <div className="w-full h-full bg-slate-950 rounded-xl overflow-hidden border border-slate-800 relative shadow-inner">
      <div className="absolute top-4 left-4 z-10 pointer-events-none">
        <h2 className="text-sm font-bold uppercase tracking-wider text-white">3D Facility Mockup</h2>
        <p className="text-xs text-slate-400 font-mono">Interactive Sensor Nodes</p>
      </div>
      
      <div className="absolute bottom-4 right-4 z-10 pointer-events-none flex gap-3">
        <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-emerald-500"></div><span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Normal</span></div>
        <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-amber-500"></div><span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Warning</span></div>
        <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-red-500"></div><span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Critical</span></div>
      </div>

      <Canvas camera={{ position: [15, 12, 15], fov: 45 }}>
        <color attach="background" args={['#020617']} />
        
        {/* Lighting */}
        <ambientLight intensity={0.4} />
        <directionalLight position={[15, 20, 10]} intensity={1} castShadow />
        <pointLight position={[-10, 10, -10]} intensity={0.5} />
        <pointLight position={[0, 4, 0]} intensity={0.8} color="#38bdf8" />
        
        {/* Environment context (Room abstraction) */}
        <group>
          {/* Floor */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
            <planeGeometry args={[40, 40]} />
            <meshStandardMaterial color="#0f172a" depthWrite={true} />
            <gridHelper args={[40, 40, '#1e293b', '#0f172a']} rotation={[Math.PI / 2, 0, 0]} />
          </mesh>
        </group>

        {/* The Building */}
        <BuildingStructure />

        {/* Sensors */}
        {sensors.map((sensor, idx) => (
          <SensorMarker key={idx} {...sensor} />
        ))}
        
        {/* Controls */}
        <OrbitControls 
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          maxPolarAngle={Math.PI / 2 - 0.05} // Prevent going below floor
        />
      </Canvas>
    </div>
  );
};

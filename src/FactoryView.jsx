import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, Line, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

const STATION_X = [-8.4, -2.8, 2.8, 8.4];

function getRenderProfile() {
  const mobile = window.matchMedia('(max-width: 700px)').matches;
  const saveData = Boolean(navigator.connection?.saveData);
  const lowMemory = Number(navigator.deviceMemory) > 0 && Number(navigator.deviceMemory) <= 4;
  const lowPower = mobile || saveData || lowMemory;
  return {
    lowPower,
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    dpr: lowPower ? 1 : Math.min(window.devicePixelRatio || 1, 1.2),
  };
}

function FlowParticle({ from, to, offset = 0, animate = true }) {
  const ref = useRef();
  const phase = useRef(offset);
  useFrame((_, delta) => {
    if (!ref.current || !animate) return;
    phase.current = (phase.current + delta * 0.42) % 1;
    const t = phase.current;
    ref.current.position.set(THREE.MathUtils.lerp(from, to, t), 0.83 + Math.sin(t * Math.PI) * 0.24, 0.56);
    ref.current.scale.setScalar(0.72 + Math.sin(t * Math.PI) * 0.45);
  });
  return <mesh ref={ref}><sphereGeometry args={[0.085, 12, 12]} /><meshBasicMaterial color="#a8ff45" toneMapped={false} /></mesh>;
}

function FanAssembly({ position, scale = 1, animate = true }) {
  const rotor = useRef();
  useFrame((_, delta) => { if (rotor.current && animate) rotor.current.rotation.z += delta * 2.2; });
  return (
    <group position={position} scale={scale}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.31, 0.31, 0.08, 32]} /><meshStandardMaterial color="#12191c" metalness={0.72} roughness={0.3} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.255, 0.018, 8, 32]} /><meshStandardMaterial color="#76b900" emissive="#31550a" emissiveIntensity={1.2} /></mesh>
      <group ref={rotor} position={[0, 0, 0.075]}>
        {[0, 1, 2, 3].map((i) => <mesh key={i} rotation={[0, 0, i * Math.PI / 2 + 0.32]} position={[0, 0.105, 0]}><boxGeometry args={[0.09, 0.23, 0.035]} /><meshStandardMaterial color="#57702f" metalness={0.48} roughness={0.38} /></mesh>)}
        <mesh><sphereGeometry args={[0.066, 16, 16]} /><meshStandardMaterial color="#b5f761" emissive="#76b900" emissiveIntensity={1.1} /></mesh>
      </group>
    </group>
  );
}

function WaferStation({ lowPower, reducedMotion }) {
  const arm = useRef();
  useFrame((state) => { if (arm.current && !reducedMotion) arm.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.55) * 0.32; });
  return (
    <group>
      <mesh position={[0, 0.62, 0]} castShadow><boxGeometry args={[2.45, 1.05, 1.72]} /><meshStandardMaterial color="#171e21" metalness={0.78} roughness={0.3} /></mesh>
      <mesh position={[0, 1.17, 0]}><boxGeometry args={[2.28, 0.08, 1.54]} /><meshStandardMaterial color="#293236" metalness={0.9} roughness={0.22} /></mesh>
      <mesh position={[0, 1.21, 0.89]}><boxGeometry args={[1.96, 0.11, 0.035]} /><meshStandardMaterial color="#76b900" emissive="#4e8700" emissiveIntensity={1.5} /></mesh>
      <mesh position={[-0.5, 1.48, 0.03]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.72, 0.72, 0.11, 64]} /><meshStandardMaterial color="#7d8888" metalness={0.88} roughness={0.22} /></mesh>
      <mesh position={[-0.5, 1.55, 0.03]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.64, 0.64, 0.035, 64]} /><meshStandardMaterial color="#304530" metalness={0.68} roughness={0.27} emissive="#18350e" emissiveIntensity={0.4} /></mesh>
      {[0, 1, 2, 3].map((i) => <mesh key={i} position={[-0.95 + (i % 2) * 0.22, 1.67, -0.18 + Math.floor(i / 2) * 0.22]}><boxGeometry args={[0.15, 0.22, 0.15]} /><meshStandardMaterial color="#c6ae73" metalness={0.82} roughness={0.24} emissive="#5a4417" emissiveIntensity={0.24} /></mesh>)}
      <group ref={arm} position={[0.72, 1.27, 0.16]}>
        <mesh position={[0, 0.18, 0]}><cylinderGeometry args={[0.22, 0.28, 0.13, 20]} /><meshStandardMaterial color="#bbc2c1" metalness={0.9} roughness={0.23} /></mesh>
        <mesh position={[0.14, 0.42, 0]} rotation={[0, 0, -0.46]}><boxGeometry args={[0.15, 0.58, 0.16]} /><meshStandardMaterial color="#d0d7d2" metalness={0.83} roughness={0.25} /></mesh>
        <mesh position={[0.31, 0.68, 0]} rotation={[0, 0, 0.38]}><boxGeometry args={[0.13, 0.46, 0.13]} /><meshStandardMaterial color="#8c9994" metalness={0.83} roughness={0.25} /></mesh>
        <mesh position={[0.42, 0.9, 0]}><sphereGeometry args={[0.09, 16, 16]} /><meshStandardMaterial color="#a5fb40" emissive="#76b900" emissiveIntensity={2} /></mesh>
      </group>
      <mesh position={[0.75, 0.72, -0.89]}><boxGeometry args={[0.78, 1.32, 0.2]} /><meshStandardMaterial color="#11181b" metalness={0.68} roughness={0.35} /></mesh>
      {[0, 1, 2].map((i) => <mesh key={i} position={[0.75, 1.1 - i * 0.3, -0.774]}><boxGeometry args={[0.5, 0.055, 0.025]} /><meshBasicMaterial color={i === 1 ? '#72cf24' : '#314832'} /></mesh>)}
      {!lowPower && <pointLight position={[-0.45, 2.15, 0.2]} color="#83e63b" intensity={1.4} distance={3} />}
    </group>
  );
}

function CodeStation({ lowPower }) {
  return (
    <group>
      {[-0.74, 0, 0.74].map((x, i) => (
        <group key={i} position={[x, 0, 0]}>
          <mesh position={[0, 0.85, 0]} castShadow><boxGeometry args={[0.62, 1.58, 0.94]} /><meshStandardMaterial color="#131a1c" metalness={0.76} roughness={0.31} /></mesh>
          <mesh position={[0, 0.88, 0.49]}><boxGeometry args={[0.5, 1.16, 0.035]} /><meshStandardMaterial color="#08100d" emissive="#051b0a" emissiveIntensity={0.6} /></mesh>
          {[0, 1, 2, 3, 4].map((j) => <mesh key={j} position={[-0.09 + (j % 2) * 0.1, 1.25 - j * 0.18, 0.519]}><boxGeometry args={[0.24 + (j % 2) * 0.08, 0.025, 0.012]} /><meshBasicMaterial color={j % 2 ? '#8ed645' : '#32b783'} /></mesh>)}
          <mesh position={[0, 1.72, 0]}><boxGeometry args={[0.55, 0.06, 0.84]} /><meshStandardMaterial color="#567a2b" emissive="#528a12" emissiveIntensity={1.05} /></mesh>
          {[0, 1, 2].map((j) => <mesh key={j} position={[-0.12 + j * 0.12, 0.18, 0.49]}><sphereGeometry args={[0.025, 10, 10]} /><meshBasicMaterial color={j === 1 ? '#ffd86c' : '#75e741'} /></mesh>)}
        </group>
      ))}
      <mesh position={[0, 1.08, -0.16]}><boxGeometry args={[2.52, 1.9, 0.035]} /><meshBasicMaterial color="#63ff70" transparent opacity={0.09} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 1.08, -0.13]}><boxGeometry args={[2.56, 1.94, 0.035]} /><meshBasicMaterial color="#63ff70" wireframe transparent opacity={0.27} /></mesh>
      <Html position={[0, 1.9, -0.11]} center distanceFactor={8} style={{ pointerEvents: 'none' }}>
        <div className="holo-code"><span>__global__</span> kernel_forge()<br /><b>tensor_core</b> → optimize()<br /><i>warp_sync(32)</i><br />{`>>>`} 編譯：<b>就緒</b></div>
      </Html>
      {!lowPower && <pointLight position={[0, 2.2, 0.5]} color="#65ef70" intensity={1.45} distance={3.8} />}
    </group>
  );
}

function SparkStation({ lowPower }) {
  return (
    <group>
      <mesh position={[0, 0.59, 0]} castShadow><boxGeometry args={[2.28, 0.14, 1.8]} /><meshStandardMaterial color="#25282a" metalness={0.7} roughness={0.34} /></mesh>
      {[-0.91, 0.91].map((x) => <mesh key={x} position={[x, 0.28, -0.57]}><boxGeometry args={[0.12, 0.62, 0.12]} /><meshStandardMaterial color="#444a47" metalness={0.83} roughness={0.32} /></mesh>)}
      {[-0.91, 0.91].map((x) => <mesh key={x} position={[x, 0.28, 0.57]}><boxGeometry args={[0.12, 0.62, 0.12]} /><meshStandardMaterial color="#444a47" metalness={0.83} roughness={0.32} /></mesh>)}
      <mesh position={[-0.17, 1.03, -0.04]} rotation={[0.03, -0.14, 0]} castShadow><boxGeometry args={[1.05, 0.72, 0.78]} /><meshStandardMaterial color="#141819" metalness={0.76} roughness={0.28} /></mesh>
      <mesh position={[-0.17, 1.04, 0.36]}><boxGeometry args={[0.81, 0.45, 0.025]} /><meshStandardMaterial color="#0a0e10" metalness={0.35} roughness={0.28} /></mesh>
      <mesh position={[-0.17, 1.04, 0.38]}><torusGeometry args={[0.15, 0.022, 8, 28]} /><meshStandardMaterial color="#d6ad5f" emissive="#5a431b" emissiveIntensity={0.8} /></mesh>
      <mesh position={[-0.17, 1.04, 0.4]}><sphereGeometry args={[0.11, 18, 18]} /><meshStandardMaterial color="#444c49" metalness={0.85} roughness={0.24} /></mesh>
      <mesh position={[0.73, 0.89, -0.12]}><boxGeometry args={[0.38, 0.26, 0.34]} /><meshStandardMaterial color="#a58246" metalness={0.83} roughness={0.24} /></mesh>
      <mesh position={[0.73, 0.91, 0.055]}><boxGeometry args={[0.25, 0.14, 0.012]} /><meshStandardMaterial color="#111716" emissive="#3d6814" emissiveIntensity={0.85} /></mesh>
      <mesh position={[0.73, 0.72, -0.12]}><boxGeometry args={[0.36, 0.035, 0.3]} /><meshStandardMaterial color="#c4a46b" metalness={0.75} /></mesh>
      <mesh position={[0, 0.68, 0.83]}><boxGeometry args={[1.6, 0.025, 0.035]} /><meshStandardMaterial color="#d1a850" emissive="#8b6526" emissiveIntensity={1.2} /></mesh>
      {!lowPower && <pointLight position={[-0.1, 1.8, 0.1]} color="#e6bb69" intensity={0.9} distance={2.8} />}
    </group>
  );
}

function ClusterStation({ lowPower, reducedMotion }) {
  return (
    <group>
      {[-0.68, 0.68].map((x, i) => (
        <group key={i} position={[x, 0, 0]}>
          <mesh position={[0, 1.02, 0]} castShadow><boxGeometry args={[0.94, 1.92, 1.16]} /><meshStandardMaterial color="#172124" metalness={0.76} roughness={0.32} /></mesh>
          <mesh position={[0, 2.02, 0]}><boxGeometry args={[0.86, 0.07, 1.06]} /><meshStandardMaterial color="#263235" metalness={0.86} roughness={0.23} /></mesh>
          <mesh position={[0, 0.1, 0]}><boxGeometry args={[0.86, 0.09, 1.06]} /><meshStandardMaterial color="#101719" metalness={0.84} /></mesh>
          {[0, 1, 2, 3].map((j) => <FanAssembly key={j} position={[-0.2 + (j % 2) * 0.4, 1.58 - Math.floor(j / 2) * 0.55, 0.606]} scale={0.75} animate={!reducedMotion} />)}
          {[0, 1, 2, 3, 4, 5].map((j) => <mesh key={j} position={[0.37, 1.73 - j * 0.25, 0.59]}><sphereGeometry args={[0.027, 8, 8]} /><meshBasicMaterial color={j % 2 ? '#4eb5ff' : '#a1ec53'} /></mesh>)}
        </group>
      ))}
      <mesh position={[0, 2.1, -0.31]}><boxGeometry args={[1.68, 0.06, 0.1]} /><meshStandardMaterial color="#6ea2a7" emissive="#3f99ab" emissiveIntensity={0.9} /></mesh>
      <mesh position={[0, 1.07, -0.76]}><boxGeometry args={[1.92, 0.08, 0.08]} /><meshStandardMaterial color="#68dceb" emissive="#137988" emissiveIntensity={1.2} /></mesh>
      {!lowPower && <pointLight position={[0, 1.2, 0.78]} color="#58d9ff" intensity={1.4} distance={3.8} />}
    </group>
  );
}

function SceneStation({ station, level, selected, incident, status, onSelect, lowPower, reducedMotion }) {
  const x = STATION_X[station.id];
  return (
    <group position={[x, 0, 0]} onClick={(e) => { e.stopPropagation(); onSelect(station.id); }} onPointerOver={() => { document.body.style.cursor = 'pointer'; }} onPointerOut={() => { document.body.style.cursor = 'default'; }}>
      <mesh position={[0, 0.12, 0]} receiveShadow><boxGeometry args={[3.25, 0.24, 2.65]} /><meshStandardMaterial color="#111719" metalness={0.64} roughness={0.44} /></mesh>
      <mesh position={[0, 0.25, 0]}><boxGeometry args={[3.08, 0.025, 2.48]} /><meshStandardMaterial color={incident ? '#692d1d' : selected ? '#34520f' : '#203522'} emissive={incident ? '#e84d1d' : selected ? '#76b900' : '#203522'} emissiveIntensity={incident ? 2 : selected ? 1.3 : 0.45} /></mesh>
      <mesh position={[0, 0.285, 0]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[1.48, 0.028, 8, 64]} /><meshStandardMaterial color={incident ? '#ff7142' : selected ? '#a7f240' : '#3d6325'} emissive={incident ? '#ff4b24' : '#76b900'} emissiveIntensity={incident ? 1.7 : selected ? 1.1 : 0.28} /></mesh>
      {station.id === 0 && <WaferStation lowPower={lowPower} reducedMotion={reducedMotion} />}
      {station.id === 1 && <CodeStation lowPower={lowPower} />}
      {station.id === 2 && <SparkStation lowPower={lowPower} />}
      {station.id === 3 && <ClusterStation lowPower={lowPower} reducedMotion={reducedMotion} />}
      <mesh position={[0, 0.39, -1.13]}><boxGeometry args={[1.7, 0.035, 0.06]} /><meshBasicMaterial color={station.accent} /></mesh>
      <Html position={[0, 2.76 + (station.id === 1 ? 0.25 : 0), 0]} center distanceFactor={8.2} style={{ pointerEvents: 'none' }}>
        <div className={`station-float ${incident ? 'is-alert' : ''}`}>
          <span className="float-top"><span className="live-dot" />{station.code} · 等級 {level}</span>
          <strong>{incident ? '需要工程診斷' : status}</strong>
          <small>{incident ? '點擊機台以開啟診斷' : station.architecture}</small>
        </div>
      </Html>
      {!lowPower && selected && <pointLight position={[0, 0.9, 0]} color={station.accent} intensity={0.7} distance={3.4} />}
    </group>
  );
}

function FactoryScene({ stations, levels, selected, event, status, onSelect, controlsRef, lowPower, reducedMotion }) {
  const camGoal = useRef(null);
  const targetGoal = useRef(new THREE.Vector3(0, 0.5, 0));
  useEffect(() => {
    if (selected === null) {
      targetGoal.current.set(0, 0.5, 0);
      camGoal.current = new THREE.Vector3(0, 12.5, 20.5);
      return;
    }
    const focus = new THREE.Vector3(STATION_X[selected], 0.6, 0);
    targetGoal.current.copy(focus);
    camGoal.current = new THREE.Vector3(STATION_X[selected] + 8.6, 8.4, 17.2);
  }, [selected]);
  useFrame(({ camera }, delta) => {
    if (!controlsRef.current || !camGoal.current) return;
    camera.position.lerp(camGoal.current, 1 - Math.exp(-delta * 1.7));
    controlsRef.current.target.lerp(targetGoal.current, 1 - Math.exp(-delta * 2.2));
  });
  const lineSegments = useMemo(() => STATION_X.slice(0, -1).map((x, i) => ({ from: x + 1.8, to: STATION_X[i + 1] - 1.8 })), []);
  return (
    <>
      <ambientLight intensity={0.72} color="#b8cfda" />
      <directionalLight position={[4, 12, 9]} intensity={1.35} color="#e0f6db" castShadow />
      {!lowPower && <pointLight position={[-9, 4, 1]} color="#76b900" intensity={4.3} distance={13} />}
      {!lowPower && <pointLight position={[10, 4, -3]} color="#1d7085" intensity={3.2} distance={14} />}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.025, 0]} receiveShadow><planeGeometry args={[38, 17]} /><meshStandardMaterial color="#0a0c10" metalness={0.26} roughness={0.72} /></mesh>
      <gridHelper args={[38, 38, '#416b22', '#1b2b1c']} position={[0, 0.002, 0]} />
      <mesh position={[0, -0.22, -7.8]}><boxGeometry args={[39, 0.42, 0.38]} /><meshStandardMaterial color="#11191a" metalness={0.64} roughness={0.3} /></mesh>
      <mesh position={[0, 0, -7.58]}><boxGeometry args={[38, 0.026, 0.035]} /><meshBasicMaterial color="#76b900" /></mesh>
      {lineSegments.map((segment, i) => (
        <group key={i}>
          <Line points={[[segment.from, 0.83, 0.56], [segment.to, 0.83, 0.56]]} color="#31482a" lineWidth={5} />
          <Line points={[[segment.from, 0.83, 0.56], [segment.to, 0.83, 0.56]]} color="#59872a" lineWidth={1.3} transparent opacity={0.65} />
          {(reducedMotion ? [] : lowPower ? [0] : [0, 0.34, 0.68]).map((offset) => <FlowParticle key={offset} from={segment.from} to={segment.to} offset={offset} />)}
        </group>
      ))}
      {stations.map((station) => <SceneStation key={station.id} station={station} level={levels[station.id]} selected={selected === station.id} incident={event?.station === station.id} status={status[station.id]} onSelect={onSelect} lowPower={lowPower} reducedMotion={reducedMotion} />)}
      <OrbitControls ref={controlsRef} makeDefault minDistance={9} maxDistance={34} maxPolarAngle={Math.PI / 2.05} minPolarAngle={0.7} enableDamping dampingFactor={0.08} />
    </>
  );
}



export default function FactoryView({ stations, levels, selected, event, status, onSelect }) {
  const controlsRef = useRef();
  const [profile, setProfile] = useState(getRenderProfile);
  useEffect(() => {
    const updateProfile = () => {
      const next = getRenderProfile();
      setProfile((current) => current.lowPower === next.lowPower && current.reducedMotion === next.reducedMotion && current.dpr === next.dpr ? current : next);
    };
    const mobileQuery = window.matchMedia('(max-width: 700px)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    window.addEventListener('resize', updateProfile, { passive: true });
    mobileQuery.addEventListener?.('change', updateProfile);
    motionQuery.addEventListener?.('change', updateProfile);
    return () => {
      window.removeEventListener('resize', updateProfile);
      mobileQuery.removeEventListener?.('change', updateProfile);
      motionQuery.removeEventListener?.('change', updateProfile);
    };
  }, []);
  return (
    <Canvas shadows={profile.lowPower ? false : true} dpr={profile.dpr} camera={{ position: [0, 12.5, 20.5], fov: 48, near: 0.1, far: 120 }} gl={{ antialias: false, powerPreference: 'low-power', stencil: false }}>
      <color attach="background" args={['#090c0e']} />
      <FactoryScene stations={stations} levels={levels} selected={selected} event={event} status={status} onSelect={onSelect} controlsRef={controlsRef} lowPower={profile.lowPower} reducedMotion={profile.reducedMotion} />
    </Canvas>
  );
}

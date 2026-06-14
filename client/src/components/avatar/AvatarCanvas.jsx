import React, { useRef, useState, useEffect, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, useGLTF, Environment } from '@react-three/drei';
import * as THREE from 'three';
import { VISEME_MAP } from '../../constants/visemeMap.js';

// Procedural Fallback Avatar
function FallbackAvatar({ getAmplitude, expression }) {
  const headRef = useRef();
  const mouthRef = useRef();
  const leftEyeRef = useRef();
  const rightEyeRef = useRef();
  const bodyRef = useRef();

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const amp = getAmplitude ? getAmplitude() : 0.05;

    // 1. Idle head bob
    if (headRef.current) {
      headRef.current.rotation.y = Math.sin(time * 0.8) * 0.03;
      headRef.current.position.y = 1.0 + Math.sin(time * 1.2) * 0.01;
    }

    // 2. Breathing cylinder body
    if (bodyRef.current) {
      bodyRef.current.scale.x = 1.0 + Math.sin(time * 1.2) * 0.005;
      bodyRef.current.scale.z = 1.0 + Math.sin(time * 1.2) * 0.005;
    }

    // 3. Audio Lip Sync (fluctuates Y scale of mouth box)
    if (mouthRef.current) {
      mouthRef.current.scale.y = Math.max(0.1, amp * 4.0);
    }

    // 4. Random eye blinks every 4 seconds
    const isBlinking = Math.floor(time) % 4 === 0 && (time % 1 < 0.15);
    if (leftEyeRef.current && rightEyeRef.current) {
      leftEyeRef.current.scale.y = isBlinking ? 0.01 : 1;
      rightEyeRef.current.scale.y = isBlinking ? 0.01 : 1;
    }
  });

  // Expressions material adjustments
  const getSkinColor = () => {
    if (expression === 'positive' || expression === 'friendly') return '#fed7aa'; // Warm peach
    if (expression === 'thinking') return '#bae6fd'; // Cyan/blue tilt
    if (expression === 'serious') return '#cbd5e1'; // Grey slate
    return '#fdebca'; // Neutral
  };

  return (
    <group position={[0, -0.6, 0]}>
      {/* Body Cylinder */}
      <mesh ref={bodyRef} position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.3, 0.4, 0.9, 32]} />
        <meshStandardMaterial color="#1e293b" roughness={0.5} />
      </mesh>

      {/* Head Sphere */}
      <mesh ref={headRef} position={[0, 1.0, 0]}>
        <sphereGeometry args={[0.3, 32, 32]} />
        <meshStandardMaterial color={getSkinColor()} roughness={0.6} />
        
        {/* Left Eye */}
        <mesh ref={leftEyeRef} position={[-0.1, 0.08, 0.23]}>
          <sphereGeometry args={[0.03, 16, 16]} />
          <meshBasicMaterial color="#0f172a" />
        </mesh>
        
        {/* Right Eye */}
        <mesh ref={rightEyeRef} position={[0.1, 0.08, 0.23]}>
          <sphereGeometry args={[0.03, 16, 16]} />
          <meshBasicMaterial color="#0f172a" />
        </mesh>

        {/* Mouth Box */}
        <mesh ref={mouthRef} position={[0, -0.08, 0.25]}>
          <boxGeometry args={[0.1, 0.04, 0.02]} />
          <meshBasicMaterial color="#475569" />
        </mesh>
      </mesh>
    </group>
  );
}

// GLTF Avatar Model Loader
function GLTFAvatar({ modelPath, getAmplitude, expression, onLoadingError }) {
  // Safe load of GLTF model inside Suspense
  const { scene, nodes } = useGLTF(modelPath);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const amp = getAmplitude ? getAmplitude() : 0.05;

    // 1. Idle head bob
    if (scene) {
      scene.rotation.y = Math.sin(time * 0.5) * 0.02;
      scene.position.y = -0.8 + Math.sin(time * 0.8) * 0.003;
    }

    // 2. Drive viseme morph target for lip sync from audio volume
    if (nodes) {
      Object.keys(nodes).forEach(key => {
        const mesh = nodes[key];
        if (mesh.morphTargetInfluences) {
          const openIdx = mesh.morphTargetDictionary?.['mouthOpen'] || mesh.morphTargetDictionary?.['viseme_aa'];
          if (openIdx !== undefined) {
            mesh.morphTargetInfluences[openIdx] = Math.min(1.0, amp * 3.5);
          }
          const smileIdx = mesh.morphTargetDictionary?.['mouthSmile'];
          if (smileIdx !== undefined) {
            mesh.morphTargetInfluences[smileIdx] = expression === 'friendly' ? 0.6 : 0;
          }
        }
      });
    }
  });

  return <primitive object={scene} scale={1.1} position={[0, -0.8, 0]} />;
}

export default function AvatarCanvas({ getAmplitude, expression, avatarMode = 'default' }) {
  const [modelError, setModelError] = useState(false);
  const [checkingModel, setCheckingModel] = useState(true);

  // Pre-flight file check to prevent Suspense errors from loading 404 redirects
  useEffect(() => {
    async function verifyModelExists() {
      try {
        const res = await fetch('/avatars/interviewer.glb', { method: 'HEAD' });
        const contentType = res.headers.get('content-type');
        
        if (!res.ok || (contentType && contentType.includes('text/html'))) {
          setModelError(true);
        } else {
          setModelError(false);
        }
      } catch (e) {
        setModelError(true);
      } finally {
        setCheckingModel(false);
      }
    }
    verifyModelExists();
  }, [avatarMode]);

  return (
    <div className="w-full h-full min-h-[350px] bg-slate-950/40 border border-slate-800 rounded-xl overflow-hidden relative">
      
      {/* Fallback Badge indicator */}
      {(modelError || checkingModel) && (
        <div className="absolute top-3 left-3 bg-amber-500/10 border border-amber-500/20 text-amber-400 px-2.5 py-1 rounded text-[10px] font-bold tracking-wider z-10">
          {checkingModel ? 'Verifying 3D Asset...' : 'Procedural Fallback Active'}
        </div>
      )}

      <Canvas camera={{ position: [0, 0, 1.4], fov: 45 }}>
        <ambientLight intensity={1.5} />
        <pointLight position={[10, 10, 10]} intensity={1.5} />
        <directionalLight position={[-5, 5, 5]} intensity={1.0} />
        
        {checkingModel ? (
          // Static fallback while checking file availability
          <FallbackAvatar getAmplitude={() => 0} expression={expression} />
        ) : modelError || avatarMode === 'minimal' ? (
          <FallbackAvatar getAmplitude={getAmplitude} expression={expression} />
        ) : (
          <Suspense fallback={<FallbackAvatar getAmplitude={getAmplitude} expression={expression} />}>
            <GLTFAvatar
              modelPath="/avatars/interviewer.glb"
              getAmplitude={getAmplitude}
              expression={expression}
              onLoadingError={() => setModelError(true)}
            />
          </Suspense>
        )}

        <OrbitControls 
          enableZoom={true} 
          enablePan={false} 
          minDistance={1.0} 
          maxDistance={2.0} 
          minPolarAngle={1.0} 
          maxPolarAngle={1.8} 
        />
        <Environment preset="city" />
      </Canvas>
    </div>
  );
}

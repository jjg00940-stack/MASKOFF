
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useRef, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../../store';
import { ARENA_SIZE, PLAYER_SPEED, GameStatus, PRIMARY_GREEN } from '../../types';
import { audio } from '../System/Audio';

const TORSO_GEO = new THREE.CylinderGeometry(0.3, 0.2, 0.8, 6);
const HEAD_GEO = new THREE.BoxGeometry(0.4, 0.45, 0.4); 
const EYE_GEO = new THREE.PlaneGeometry(0.18, 0.05); 

const PLAYER1_COLOR = '#00f3ff'; // Neon Cyan
const PLAYER2_COLOR = '#ff00ff'; // Neon Magenta

interface PlayerMeshProps {
  id: number;
  color: string;
  isP2?: boolean;
}

const PlayerInstance: React.FC<PlayerMeshProps> = ({ id, color, isP2 = false }) => {
  const meshRef = useRef<THREE.Group>(null);
  const pulseRef = useRef<THREE.Mesh>(null);
  const { status, isMultiplayer, mobileMovement } = useStore();
  const [keys, setKeys] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const down = (e: KeyboardEvent) => setKeys(k => ({ ...k, [e.key.toLowerCase()]: true }));
    const up = (e: KeyboardEvent) => setKeys(k => ({ ...k, [e.key.toLowerCase()]: false }));
    const click = () => { if (!isP2) triggerPulse(); };
    
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('mobile-pulse', () => { if (!isP2) triggerPulse(); });

    if (!isP2) {
      window.addEventListener('mousedown', click);
      window.addEventListener('touchstart', click);
    }
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      if (!isP2) {
        window.removeEventListener('mousedown', click);
        window.removeEventListener('touchstart', click);
      }
    };
  }, [isP2]);

  useEffect(() => {
    if (status !== GameStatus.PLAYING) return;
    if (isP2) { if (keys['enter'] || keys['shift']) triggerPulse(); } 
    else { if (keys[' ']) triggerPulse(); }
  }, [keys, status]);

  const triggerPulse = () => {
    if (status !== GameStatus.PLAYING) return;
    if (pulseRef.current && !pulseRef.current.visible) {
        audio.playPulse();
        pulseRef.current.scale.set(0, 0, 0);
        pulseRef.current.visible = true;
        window.dispatchEvent(new CustomEvent('mask-pulse', { 
            detail: { position: meshRef.current?.position.clone() } 
        }));
    }
  };

  useFrame((state, delta) => {
    if (!meshRef.current || status !== GameStatus.PLAYING) return;

    const move = new THREE.Vector3(0, 0, 0);
    if (isP2) {
      if (keys['arrowup']) move.z -= 1;
      if (keys['arrowdown']) move.z += 1;
      if (keys['arrowleft']) move.x -= 1;
      if (keys['arrowright']) move.x += 1;
    } else {
      if (keys['w']) move.z -= 1;
      if (keys['s']) move.z += 1;
      if (keys['a']) move.x -= 1;
      if (keys['d']) move.x += 1;
      if (mobileMovement.x !== 0 || mobileMovement.z !== 0) {
        move.x += mobileMovement.x;
        move.z += mobileMovement.z;
      }
      if (!isMultiplayer) {
        if (keys['arrowup']) move.z -= 1;
        if (keys['arrowdown']) move.z += 1;
        if (keys['arrowleft']) move.x -= 1;
        if (keys['arrowright']) move.x += 1;
      }
    }

    if (move.length() > 0) {
      move.normalize().multiplyScalar(PLAYER_SPEED * delta);
      meshRef.current.position.add(move);
      const targetRotation = Math.atan2(move.x, move.z);
      meshRef.current.rotation.y = THREE.MathUtils.lerp(meshRef.current.rotation.y, targetRotation, 10 * delta);
    }

    const limit = ARENA_SIZE / 2 - 1;
    meshRef.current.position.x = THREE.MathUtils.clamp(meshRef.current.position.x, -limit, limit);
    meshRef.current.position.z = THREE.MathUtils.clamp(meshRef.current.position.z, -limit, limit);

    if (pulseRef.current && pulseRef.current.visible) {
        const s = pulseRef.current.scale.x + delta * 30;
        pulseRef.current.scale.set(s, s, s);
        (pulseRef.current.material as THREE.MeshBasicMaterial).opacity = 1 - (s / 15);
        if (s > 15) pulseRef.current.visible = false;
    }

    meshRef.current.position.y = 1.0 + Math.sin(state.clock.elapsedTime * 4 + (isP2 ? 1 : 0)) * 0.1;
  });

  return (
    <group ref={meshRef} position={[isP2 ? 2 : -2, 0, 0]} userData={{ isPlayer: true }}>
      <mesh ref={pulseRef} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
          <ringGeometry args={[0.9, 1.0, 32]} />
          <meshBasicMaterial color={color} transparent opacity={1} />
      </mesh>
      
      <group>
        <mesh geometry={TORSO_GEO} castShadow>
          <meshStandardMaterial color="#050505" metalness={1} roughness={0.05} />
        </mesh>
        <group position={[0, 0.6, 0]}>
          <mesh geometry={HEAD_GEO} castShadow>
            <meshStandardMaterial color="#050505" />
          </mesh>
          <mesh position={[-0.12, 0.05, 0.21]} geometry={EYE_GEO} rotation={[0,0,0.2]}>
             <meshStandardMaterial color={color} emissive={color} emissiveIntensity={8} />
          </mesh>
          <mesh position={[0.12, 0.05, 0.21]} geometry={EYE_GEO} rotation={[0,0,-0.2]}>
             <meshStandardMaterial color={color} emissive={color} emissiveIntensity={8} />
          </mesh>
        </group>
      </group>
      <pointLight color={color} intensity={2.5} distance={6} />
    </group>
  );
};

export const Player: React.FC = () => {
  const { isMultiplayer } = useStore();
  return (
    <>
      <PlayerInstance id={1} color={PLAYER1_COLOR} />
      {isMultiplayer && <PlayerInstance id={2} color={PLAYER2_COLOR} isP2 />}
    </>
  );
};

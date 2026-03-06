
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useRef, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { v4 as uuidv4 } from 'uuid';
import { useStore } from '../../store';
import { GameObject, ObjectType, ARENA_SIZE, GameStatus, ENEMY_SPEED_BASE, PRIMARY_GREEN, TARGET_WORD, TARGET_COLORS } from '../../types';
import { audio } from '../System/Audio';

const ENEMY_GEO = new THREE.IcosahedronGeometry(0.6, 0);
const GEM_GEO = new THREE.OctahedronGeometry(0.4, 0);

const SYSTEM_NAMES = [
    'McVersePilot', 'krypto_wurfel', 'RefMonster', 'nobsfud', 'Cryptopepper3',
    'goldsmols', 'jasonmdesimone', 'TFOACount', 'TheDazzleNovak', 'RussellKlein',
    'Spicy_Rich', 'NEON_GHOST', 'DATA_THIEF', 'VOID_RUNNER', 'AGENT_X', 'UNMASKER_01'
];

export const LevelManager: React.FC = () => {
  const { status, damageMask, collectLetter, collectGem, collectedLetters, isMultiplayer } = useStore();
  const [entities, setEntities] = useState<GameObject[]>([]);
  const entitiesRef = useRef<GameObject[]>([]);
  const lastSpawn = useRef(0);
  const playerPositions = useRef<THREE.Vector3[]>([]);

  useEffect(() => {
    if (status !== GameStatus.PLAYING) {
        entitiesRef.current = [];
        setEntities([]);
    }
  }, [status]);

  useEffect(() => {
    const onPulse = (e: any) => {
        const pulsePos = e.detail.position;
        entitiesRef.current.forEach(ent => {
            if (ent.type === ObjectType.ENEMY) {
                const entPos = new THREE.Vector3(...ent.position);
                const d = entPos.distanceTo(pulsePos);
                if (d < 7) {
                    const dir = entPos.sub(pulsePos).normalize();
                    // Powerful shockwave effect
                    ent.velocity = [dir.x * 25, 0, dir.z * 25];
                }
            }
        });
    };
    window.addEventListener('mask-pulse', onPulse);
    return () => window.removeEventListener('mask-pulse', onPulse);
  }, []);

  useFrame((state, delta) => {
    if (status !== GameStatus.PLAYING) return;
    const time = state.clock.elapsedTime;

    // Track Players using the isPlayer tag
    const players = state.scene.children.filter(c => c.userData?.isPlayer);
    playerPositions.current = players.map(p => p.position.clone());

    if (playerPositions.current.length === 0) return;

    // Spawning logic
    const spawnRate = isMultiplayer ? 0.8 : 1.3;
    if (time - lastSpawn.current > spawnRate) {
        lastSpawn.current = time;
        const side = Math.floor(Math.random() * 4);
        let x = 0, z = 0;
        const margin = ARENA_SIZE / 2;
        if (side === 0) { x = -margin; z = (Math.random() - 0.5) * ARENA_SIZE; }
        else if (side === 1) { x = margin; z = (Math.random() - 0.5) * ARENA_SIZE; }
        else if (side === 2) { z = -margin; x = (Math.random() - 0.5) * ARENA_SIZE; }
        else { z = margin; x = (Math.random() - 0.5) * ARENA_SIZE; }

        const typeRoll = Math.random();
        let type = ObjectType.ENEMY;
        let color = '#ff0000';
        let val = '';
        let targetIdx = -1;
        let name = '';

        if (typeRoll > 0.88) {
            const currentLetters = collectedLetters || [];
            const avail = TARGET_WORD.map((_, i) => i).filter(i => !currentLetters.includes(i));
            if (avail.length > 0) {
                targetIdx = avail[Math.floor(Math.random() * avail.length)];
                type = ObjectType.LETTER;
                val = TARGET_WORD[targetIdx];
                color = TARGET_COLORS[targetIdx];
            }
        } else if (typeRoll > 0.75) {
            type = ObjectType.GEM;
            color = '#ffcc00';
        }

        if (type === ObjectType.ENEMY) {
            let stored = [];
            try {
                stored = JSON.parse(localStorage.getItem('arena_champions') || '[]') || [];
            } catch {
                stored = [];
            }
            const namesPool = stored.length > 0 ? [...stored.map((s: any) => s.address), ...SYSTEM_NAMES] : SYSTEM_NAMES;
            name = namesPool[Math.floor(Math.random() * namesPool.length)];
        }

        const newEnt: GameObject = {
            id: uuidv4(),
            type,
            position: [x, type === ObjectType.ENEMY ? 0.6 : 1.0, z],
            active: true,
            color,
            value: val,
            targetIndex: targetIdx,
            velocity: [0, 0, 0],
            name
        };
        entitiesRef.current.push(newEnt);
    }

    // AI and Movement logic
    const nextEntities: GameObject[] = [];
    entitiesRef.current.forEach(ent => {
        if (!ent.active) return;
        const pos = new THREE.Vector3(...ent.position);
        
        if (ent.type === ObjectType.ENEMY) {
            // Find closest player to pursue
            let closestDist = Infinity;
            let targetPos = new THREE.Vector3();
            playerPositions.current.forEach(pPos => {
                const d = pos.distanceTo(pPos);
                if (d < closestDist) {
                    closestDist = d;
                    targetPos.copy(pPos);
                }
            });

            // Pursuit movement
            const dir = targetPos.clone().sub(pos).normalize();
            
            // If they are knocking into you
            if (closestDist < 0.85) {
                damageMask(0.5 * delta * 60); 
                const rebound = pos.clone().sub(targetPos).normalize();
                // Gentle bounce back on collision
                ent.velocity = [rebound.x * 6, 0, rebound.z * 6];
                if (Math.random() > 0.95) audio.playDamage();
            } else {
                // Persistent Homing AI
                pos.x += dir.x * ENEMY_SPEED_BASE * delta;
                pos.z += dir.z * ENEMY_SPEED_BASE * delta;
            }

            // Apply external velocity (knockback / inertia)
            if (ent.velocity) {
                pos.x += ent.velocity[0] * delta;
                pos.z += ent.velocity[2] * delta;
                // Friction to slow down inertia
                ent.velocity[0] *= 0.92;
                ent.velocity[2] *= 0.92;
            }
        } else {
            // Pickups collision logic
            playerPositions.current.forEach(pPos => {
                if (pos.distanceTo(pPos) < 1.3 && ent.active) {
                    if (ent.type === ObjectType.LETTER) {
                        collectLetter(ent.targetIndex!);
                        audio.playLetterCollect();
                    } else {
                        collectGem(100);
                        audio.playGemCollect();
                    }
                    ent.active = false;
                }
            });
        }

        ent.position = [pos.x, pos.y, pos.z];
        if (ent.active) nextEntities.push(ent);
    });

    entitiesRef.current = nextEntities;
    setEntities([...nextEntities]);
  });

  return (
    <group>
      {entities.map(ent => (
        <group key={ent.id} position={ent.position}>
          {ent.type === ObjectType.ENEMY ? (
            <>
              <mesh>
                <primitive object={ENEMY_GEO}>
                  <meshStandardMaterial color="#0a0000" emissive="#ff0000" emissiveIntensity={2} />
                </primitive>
              </mesh>
              <Html position={[0, 1.3, 0]} center distanceFactor={10}>
                <div className="bg-black/90 border border-red-500/50 px-2 py-0.5 rounded-sm pointer-events-none whitespace-nowrap shadow-[0_0_10px_rgba(255,0,0,0.3)]">
                   <p className="text-[9px] font-cyber text-red-500 uppercase tracking-widest leading-none font-bold">
                    {ent.name}
                   </p>
                </div>
              </Html>
            </>
          ) : ent.type === ObjectType.GEM ? (
            <mesh>
              <primitive object={GEM_GEO}>
                <meshStandardMaterial color={ent.color} emissive={ent.color} emissiveIntensity={5} />
              </primitive>
            </mesh>
          ) : (
            <group scale={[1.4, 1.4, 1.4]}>
                <mesh>
                    <boxGeometry args={[0.5, 0.5, 0.5]} />
                    <meshStandardMaterial color={ent.color} emissive={ent.color} emissiveIntensity={3} />
                </mesh>
                <Html position={[0, 0.7, 0]} center distanceFactor={8}>
                    <div className="text-white font-black text-sm font-cyber drop-shadow-[0_0_5px_rgba(255,255,255,0.5)]">{ent.value}</div>
                </Html>
            </group>
          )}
        </group>
      ))}
    </group>
  );
};

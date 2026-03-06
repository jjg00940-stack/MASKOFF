
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React from 'react';
import { ARENA_SIZE, PRIMARY_GREEN } from '../../types';

export const Environment: React.FC = () => {
  return (
    <>
      <color attach="background" args={['#05000a']} />
      <gridHelper args={[ARENA_SIZE, 25, PRIMARY_GREEN, '#220044']} position={[0, 0, 0]} />
      
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <planeGeometry args={[ARENA_SIZE, ARENA_SIZE]} />
        <meshStandardMaterial color="#0a0015" roughness={0.5} />
      </mesh>

      <ambientLight intensity={0.4} />
      <pointLight position={[10, 10, 10]} intensity={1.5} color="#7000ff" />
      <pointLight position={[-10, 5, -10]} intensity={1} color={PRIMARY_GREEN} />
      
      {/* Arena Walls */}
      <group userData={{ isEnvironment: true }}>
        <mesh position={[0, 1, ARENA_SIZE/2]}>
          <boxGeometry args={[ARENA_SIZE, 2, 0.1]} />
          <meshStandardMaterial color={PRIMARY_GREEN} transparent opacity={0.15} wireframe />
        </mesh>
        <mesh position={[0, 1, -ARENA_SIZE/2]}>
          <boxGeometry args={[ARENA_SIZE, 2, 0.1]} />
          <meshStandardMaterial color={PRIMARY_GREEN} transparent opacity={0.15} wireframe />
        </mesh>
        <mesh position={[ARENA_SIZE/2, 1, 0]} rotation={[0, Math.PI/2, 0]}>
          <boxGeometry args={[ARENA_SIZE, 2, 0.1]} />
          <meshStandardMaterial color={PRIMARY_GREEN} transparent opacity={0.15} wireframe />
        </mesh>
        <mesh position={[-ARENA_SIZE/2, 1, 0]} rotation={[0, Math.PI/2, 0]}>
          <boxGeometry args={[ARENA_SIZE, 2, 0.1]} />
          <meshStandardMaterial color={PRIMARY_GREEN} transparent opacity={0.15} wireframe />
        </mesh>
      </group>
    </>
  );
};

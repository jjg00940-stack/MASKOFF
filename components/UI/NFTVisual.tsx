
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useMemo, useState } from 'react';
import { User, Ghost, Cpu, Binary, Database, Network, Layers, Sparkles, Image as ImageIcon, Brain, Hexagon, Component, Orbit, Zap, Sword, Shield, Podcast } from 'lucide-react';

export const MaskLogo = ({ className = "", style = {} }) => (
  <svg viewBox="0 0 100 100" className={className} style={style} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M50 90 L25 75 L20 60 L15 50 L20 35 L25 15 L35 25 L50 20 L65 25 L75 15 L80 35 L85 50 L80 60 L75 75 Z" />
    <path d="M30 40 L45 50 L40 55 L25 50 Z" />
    <path d="M70 40 L55 50 L60 55 L75 50 Z" />
    <path d="M50 45 L45 60 L50 75 L55 60 Z" />
    <path d="M40 70 L45 85 L50 80 L55 85 L60 70" />
    <path d="M35 30 Q50 35 65 30" strokeWidth="1.5" />
  </svg>
);

export type NFTRarity = 'LEGENDARY' | 'EPIC' | 'RARE' | 'COMMON';
export type NFTType = 'RUNNER' | 'AGENT' | 'CORE' | 'NODE' | 'FRAGMENT' | 'VAULT' | 'PROTOCOL' | 'LOGO' | 'CUSTOM' | 'ARCHITECT' | 'GLADIATOR' | 'WARRIOR' | 'PODCAST';

interface NFTVisualProps {
  id: number | string;
  rarity: NFTRarity | string;
  type: NFTType | string;
  customColor?: string;
  className?: string;
  imageUrl?: string;
}

export const NFTVisual: React.FC<NFTVisualProps> = ({ id, rarity, type, customColor, className = "", imageUrl }) => {
  const [imgError, setImgError] = useState(false);
  
  const numId = typeof id === 'string' ? parseInt(id.replace(/\D/g, '')) || 0 : id;

  const primaryColor = useMemo(() => {
    if (customColor) return customColor;
    switch(rarity) {
      case 'LEGENDARY': return '#fbbf24'; // Gold
      case 'EPIC': return '#ff00ff';      // Fuchsia
      case 'RARE': return '#00f3ff';      // Cyan
      default: return '#7000ff';          // Purple
    }
  }, [rarity, customColor]);

  const visualSeed = useMemo(() => {
    const rotation = (numId * 15) % 360;
    const scale = 0.8 + ((numId % 5) * 0.1);
    const glitchOffset = (numId % 4);
    const patternType = numId % 4;
    const hueShift = (numId * 20) % 60 - 30;
    return { rotation, scale, glitchOffset, patternType, hueShift };
  }, [numId]);

  const Icon = useMemo(() => {
    switch(type) {
      case 'RUNNER': return User;
      case 'AGENT': return Ghost;
      case 'CORE': return Cpu;
      case 'NODE': return Hexagon;
      case 'FRAGMENT': return Binary;
      case 'VAULT': return Database;
      case 'PROTOCOL': return Network;
      case 'LOGO': return MaskLogo;
      case 'ARCHITECT': return Brain;
      case 'GLADIATOR': return Sword;
      case 'WARRIOR': return Shield;
      case 'PODCAST': return Podcast;
      default: {
        const options = [Layers, Hexagon, Component, Orbit, Zap];
        return options[numId % options.length];
      }
    }
  }, [type, numId]);

  const renderBackground = () => {
    const { patternType } = visualSeed;
    const color = primaryColor + '11';
    switch(patternType) {
      case 0: return `linear-gradient(to right, ${color} 1px, transparent 1px), linear-gradient(to bottom, ${color} 1px, transparent 1px)`;
      case 1: return `radial-gradient(${color} 1px, transparent 1px)`;
      case 2: return `repeating-linear-gradient(45deg, transparent 0, transparent 4px, ${color} 4px, ${color} 5px)`;
      default: return `repeating-linear-gradient(to right, ${color} 0, ${color} 1px, transparent 1px, transparent 10px)`;
    }
  };

  return (
    <div className={`w-full h-full relative overflow-hidden flex items-center justify-center bg-[#0a0015] group ${className}`}>
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div 
          className="absolute inset-0 transition-all duration-1000 group-hover:scale-110"
          style={{
            backgroundSize: visualSeed.patternType === 1 ? '15px 15px' : '20px 20px',
            backgroundImage: renderBackground(),
            filter: `hue-rotate(${visualSeed.hueShift}deg)`
          }}
        />
        <div 
          className="absolute inset-0 opacity-20 blur-[50px] animate-pulse"
          style={{ 
            background: `radial-gradient(circle at center, ${primaryColor}, transparent 70%)`,
          }}
        />
      </div>

      <div className="relative z-10 w-full h-full transform transition-all duration-1000 group-hover:scale-105 flex items-center justify-center">
        {imageUrl && !imgError ? (
          <img 
            src={imageUrl} 
            alt={`NFT ${id}`}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover rounded-xl border border-white/5"
          />
        ) : (
          <div className="relative" style={{ scale: visualSeed.scale.toString() }}>
            <Icon 
              className="w-24 h-24 relative z-10 drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]" 
              style={{ color: primaryColor }} 
            />
            <div className="absolute inset-0 opacity-0 group-hover:opacity-60 transition-opacity mix-blend-screen pointer-events-none">
               <Icon className="w-24 h-24 absolute" style={{ top: `${visualSeed.glitchOffset}px`, color: '#00ffff' }} />
               <Icon className="w-24 h-24 absolute" style={{ bottom: `${visualSeed.glitchOffset}px`, color: '#ff00ff' }} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

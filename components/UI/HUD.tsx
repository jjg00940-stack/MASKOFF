
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Shield, Zap, Trophy, Wallet, Loader2, LogOut, Medal, Copy, Check, Users, X, Activity, PlusCircle, ArrowUpCircle, User, Users as UsersIcon, ArrowRight, Clock, ChevronDown, ChevronUp, Sparkles, Send, Coins, Fingerprint, Cpu, ExternalLink, ShieldCheck, Terminal, Lock, Power, AlertTriangle, Bug, Globe, Image as ImageIcon, Box, Layers, Dna, ZapOff, Ghost, Share2, ArrowRightLeft, Sword, Fish, Bird, Siren, PawPrint, Flame, TrendingUp, Ticket, Map, Zap as ZapIcon, Binary, Database, Network, Brain, Bot, Rocket, ShieldAlert, Twitter, MessageSquare, Search, Settings, Command, Play, List, Link as LinkIcon, Share, Timer, AlertCircle, Eye, EyeOff, Calendar, Hash, Key, ArrowLeft, Info, LogIn } from 'lucide-react';
import { useStore } from '../../store';
import { GameStatus, TARGET_WORD, PRIMARY_GREEN, CONTRACT_ADDRESS, TARGET_COLORS } from '../../types';
import { audio } from '../System/Audio';
import { NFTVisual, MaskLogo } from './NFTVisual';
import { v4 as uuidv4 } from 'uuid';

// --- VISUAL COMPONENTS ---

const PumpFunLogo = ({ className = "", style = {} }) => (
  <svg viewBox="0 0 100 100" className={className} style={style} fill="none" xmlns="http://www.w3.org/2000/svg">
    <g transform="rotate(-45 50 50)">
        <rect x="22" y="12" width="56" height="76" rx="28" fill="#0d2622" />
        <path d="M26 40 V28 A24 24 0 0 1 74 28 V40 H26 Z" fill="white" />
        <path d="M26 40 V72 A24 24 0 0 0 74 72 V40 H26 Z" fill="#2cc485" />
        <path d="M60 40 V72 A24 24 0 0 0 74 65" fill="none" stroke="#1a7551" strokeWidth="4" opacity="0.2" />
        <path d="M34 68 A8 8 0 0 0 34 82" stroke="white" strokeWidth="4" strokeLinecap="round" opacity="0.6" />
        <circle cx="34" cy="62" r="2.5" fill="white" opacity="0.4" />
    </g>
  </svg>
);

const PumpFunFloaters: React.FC = () => {
  const floaters = useMemo(() => {
    return new Array(35).fill(0).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: 35 + Math.random() * 25, 
      duration: 12 + Math.random() * 15,
      delay: Math.random() * -20,
      opacity: 0.5 + Math.random() * 0.4, 
      rotation: Math.random() * 360
    }));
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {floaters.map(f => (
        <div
          key={f.id}
          className="absolute animate-[float_linear_infinite]"
          style={{
            left: `${f.x}%`,
            top: `${f.y}%`,
            width: `${f.size}px`,
            height: `${f.size}px`,
            opacity: f.opacity,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
            transform: `rotate(${f.rotation}deg)`
          }}
        >
          <PumpFunLogo className="w-full h-full drop-shadow-[0_0_15px_rgba(44,196,133,0.8)]" />
        </div>
      ))}
      <style>{`
        @keyframes float {
          0% { transform: translate(0, 0) rotate(0deg); }
          33% { transform: translate(100px, 60px) rotate(120deg); }
          66% { transform: translate(-60px, 100px) rotate(240deg); }
          100% { transform: translate(0, 0) rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

// --- MOBILE CONTROLS ---

const MobileJoystick: React.FC = () => {
  const setMobileMovement = useStore(s => s.setMobileMovement);
  const containerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const handleTouch = (e: React.TouchEvent | React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    const dx = clientX - centerX;
    const dy = clientY - centerY;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const maxRadius = rect.width / 2;
    const limitedDist = Math.min(dist, maxRadius);
    const angle = Math.atan2(dy, dx);

    const nx = Math.cos(angle) * limitedDist;
    const ny = Math.sin(angle) * limitedDist;

    setPos({ x: nx, y: ny });
    setMobileMovement(nx / maxRadius, ny / maxRadius);
  };

  const stop = () => {
    setActive(false);
    setPos({ x: 0, y: 0 });
    setMobileMovement(0, 0);
  };

  return (
    <div 
      ref={containerRef}
      className="fixed bottom-12 left-12 w-32 h-32 rounded-full bg-cyan-500/10 border-2 border-cyan-500/20 backdrop-blur-md z-[60] touch-none flex items-center justify-center"
      onTouchStart={() => setActive(true)}
      onTouchMove={(e) => active && handleTouch(e)}
      onTouchEnd={stop}
      onMouseDown={() => setActive(true)}
      onMouseMove={(e) => active && handleTouch(e)}
      onMouseUp={stop}
      onMouseLeave={stop}
    >
      <div 
        className="w-12 h-12 rounded-full bg-cyan-400 shadow-[0_0_20px_#00f3ff] transition-transform duration-75"
        style={{ transform: `translate(${pos.x}px, ${pos.y}px)` }}
      />
    </div>
  );
};

const PulseButton: React.FC = () => {
  const status = useStore(s => s.status);
  const triggerPulse = () => {
    if (status !== GameStatus.PLAYING) return;
    window.dispatchEvent(new CustomEvent('mobile-pulse'));
  };

  return (
    <button 
      onClick={triggerPulse}
      className="fixed bottom-12 right-12 w-24 h-24 rounded-full bg-fuchsia-500/20 border-4 border-fuchsia-500 text-fuchsia-500 z-[60] flex items-center justify-center active:scale-90 transition-transform shadow-[0_0_30px_rgba(255,0,255,0.3)]"
    >
      <Zap className="w-10 h-10 fill-current" />
    </button>
  );
};

// --- CONFIGURATION ---
const XBrandIcon = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor">
    <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932 6.064-6.932zm-1.292 19.49h2.039L6.486 3.24H4.298l13.311 17.403z" />
  </svg>
);

const DiscordIcon = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor">
    <path d="M20.317 4.37a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 00-5.487 0 12.64 12.64 0 00-.617-1.25.077.077 0 00-.079-.037A19.736 19.736 0 003.68 4.37a.07.07 0 00-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 00.031.057 19.9 19.9 0 005.993 3.03.078.078 0 005.993 3.03.078.078 0 00.084-.028 14.09 14.09 0 001.226-1.994.076.076 0 00-.041-.106 13.107 13.107 0 01-1.872-.892.077.077 0 01-.008-.128 10.2 10.2 0 00.372-.292.074.074 0 01.077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 01.078.01c.12.098.246.198.373.292a.077.077 0 01-.006.127 12.299 12.299 0 01-1.873.892.077.077 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084-.028 19.839 19.839 0 006.002-3.03.078.078 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.086 2.157 2.419 0 1.334-.947 2.419-2.157 2.419zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.086 2.157 2.419 0 1.334-.946 2.419-2.157 2.419z"/>
  </svg>
);

const TestWatermark: React.FC = () => null;

const HackerBackground: React.FC = () => {
  const [columns, setColumns] = useState<number[]>([]);

  useEffect(() => {
    const colCount = Math.floor(window.innerWidth / 20);
    setColumns(new Array(colCount).fill(0).map(() => Math.random() * -100));
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
      <div className="flex justify-between w-full h-full px-2">
        {(columns || []).map((start, i) => (
          <div key={i} className="flex flex-col text-[10px] font-mono text-fuchsia-500/80 leading-none select-none">
            <div 
              className="animate-[matrix_15s_linear_infinite]"
              style={{ animationDelay: `${start}s`, marginTop: `${start * 10}px` }}
            >
              {new Array(50).fill(0).map((_, j) => (
                <div key={j} className="py-1">
                  {String.fromCharCode(0x30A0 + Math.random() * 96)}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <style>{`
        @keyframes matrix {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(100%); }
        }
      `}</style>
    </div>
  );
};

const SplashScreen: React.FC = () => {
  const setStatus = useStore(s => s.setStatus);
  const [glitch, setGlitch] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setGlitch(true);
      setTimeout(() => setGlitch(false), 150);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleEnter = () => {
    audio.init();
    audio.playMenuClick();
    setStatus(GameStatus.MENU);
  };

  return (
    <div className="absolute inset-0 z-[500] bg-black flex flex-col items-center justify-center p-6 overflow-hidden pointer-events-auto font-cyber">
      <HackerBackground />
      <TestWatermark />
      
      <div className="absolute inset-0 pointer-events-none z-10">
        <div className="w-full h-px bg-cyan-500/20 shadow-[0_0_15px_#00f3ff] absolute top-0 left-0 animate-[scan_4s_linear_infinite]" />
      </div>

      <div className="relative z-20 flex flex-col items-center text-center">
        <div className="mb-8 relative group">
          <MaskLogo className={`w-32 h-32 md:w-48 md:h-48 text-cyan-400 drop-shadow-[0_0_40px_#00f3ff] transition-transform duration-500 ${glitch ? 'translate-x-1 -translate-y-1' : ''}`} />
          <div className="absolute inset-0 bg-cyan-500/10 blur-3xl rounded-full -z-10 animate-pulse" />
        </div>

        <div className={`space-y-4 mb-12 transition-all ${glitch ? 'skew-x-2 opacity-80' : ''}`}>
          <h1 className="text-4xl md:text-7xl font-black text-white tracking-[0.2em] uppercase leading-none text-glow text-center drop-shadow-[0_0_20px_rgba(0,243,255,0.5)]">
            WELCOME TO THE <br/>
            <span className="text-fuchsia-500">$MASKOFF</span> GAME
          </h1>
          <div className="h-px w-32 bg-cyan-500 mx-auto opacity-50 shadow-[0_0_100px_cyan]" />
          <p className="text-[10px] md:text-sm text-cyan-400/60 tracking-[0.4em] uppercase font-bold">
            PROTOCOL STATUS: <span className="text-fuchsia-500 animate-pulse">SYSTEM_OVERRIDE</span>
          </p>
        </div>

        <button 
          onClick={handleEnter}
          className="group relative px-12 py-6 bg-transparent overflow-hidden rounded-xl border border-cyan-500/30 hover:border-cyan-400 transition-all shadow-[0_0_30px_rgba(255,255,255,0.1)] hover:shadow-[0_0_50px_rgba(255,255,255,0.3)]"
        >
          <div className="absolute inset-0 bg-cyan-500/5 group-hover:bg-cyan-500/20 transition-colors" />
          <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-cyan-400/20 to-transparent" />
          
          <div className="relative flex items-center space-x-4">
            <Terminal className="w-6 h-6 text-cyan-400 group-hover:scale-110 transition-transform" />
            <span className="text-xl md:text-2xl font-black text-cyan-400 tracking-widest uppercase group-hover:text-white">
              START GAME
            </span>
          </div>
        </button>
      </div>

      <style>{`
        @keyframes scan {
          0% { top: 0% }
          100% { top: 100% }
        }
        .text-glow {
            text-shadow: 0 0 10px rgba(255,255,255,0.5), 0 0 20px rgba(0,243,255,0.3);
        }
      `}</style>
    </div>
  );
};

// --- PLATFORM LINK MODAL ---
const PlatformLinkModal: React.FC<{ platform: string; onClose: () => void }> = ({ platform, onClose }) => {
    const { setPlatformConnected } = useStore();
    const [status, setStatus] = useState<'IDLE' | 'EXTERNAL_HANDSHAKE' | 'AUTHORIZING' | 'SUCCESS'>('IDLE');
    const [progress, setProgress] = useState(0);

    const platformDetails = useMemo(() => {
      const details: Record<string, { icon: any, label: string, url: string, permissions: string[] }> = {
        'X': { 
            icon: XBrandIcon, 
            label: 'X (Twitter)', 
            url: 'https://x.com/WHERESIG',
            permissions: ['Post messages', 'View timeline', 'Manage followers'] 
        },
        'DISCORD': { 
            icon: DiscordIcon, 
            label: 'Discord', 
            url: 'https://discord.gg/arena',
            permissions: ['Join servers', 'Send messages', 'Read chat history'] 
        },
        'ARENA': { 
            icon: Globe, 
            label: 'Arena.social', 
            url: 'https://arena.social/community/0xc38FBf5059a353801311aF7136688057789B6481',
            permissions: ['Community access', 'Protocol sync'] 
        }
      };
      return details[platform] || { icon: Globe, label: platform, url: '#', permissions: ['Universal access'] };
    }, [platform]);

    const handleAuthorizeStart = () => {
        audio.playMenuClick();
        window.open(platformDetails.url, '_blank');
        setStatus('EXTERNAL_HANDSHAKE');
    };

    const handleVerifyConnection = async () => {
        audio.playMenuClick();
        setStatus('AUTHORIZING');
        for (let i = 0; i <= 100; i += 4) {
            setProgress(i);
            await new Promise(r => setTimeout(r, 60));
        }
        setPlatformConnected(platform, true);
        setStatus('SUCCESS');
        audio.playLetterCollect();
    };

    const IconComp = platformDetails.icon;

    return (
        <div className="fixed inset-0 z-[400] flex items-center justify-center p-4 bg-black/95 backdrop-blur-3xl pointer-events-auto font-cyber">
            <div className="w-full max-md:px-4 flex items-center justify-center">
            <div className="w-full max-md:max-w-md bg-zinc-950 border border-cyan-500/30 rounded-[40px] p-10 relative overflow-hidden shadow-[0_0_100px_rgba(0,243,255,0.2)]">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent animate-pulse" />
                
                {status !== 'AUTHORIZING' && (
                    <button onClick={onClose} className="absolute top-8 right-8 text-cyan-900 hover:text-cyan-400 transition-colors">
                        <X className="w-6 h-6" />
                    </button>
                )}

                <div className="text-center">
                    {status === 'IDLE' && (
                        <div className="animate-in zoom-in duration-300">
                            <div className="w-24 h-24 bg-cyan-500/10 rounded-3xl flex items-center justify-center mx-auto mb-8 border border-cyan-500/20 shadow-2xl">
                                <IconComp className="w-12 h-12 text-cyan-400" />
                            </div>
                            <h2 className="text-3xl font-black text-white tracking-widest uppercase mb-2">NEURAL_LINK</h2>
                            <p className="text-[10px] text-cyan-400/60 uppercase tracking-[0.4em] mb-10">AUTHORIZING_{platform}_GATEWAY</p>

                            <div className="bg-white/5 border border-white/5 rounded-3xl p-6 mb-10 text-left space-y-4">
                                <p className="text-[9px] text-cyan-800 uppercase font-black tracking-widest mb-2 flex items-center space-x-2">
                                    <Lock className="w-3 h-3" />
                                    <span>REQUESTED_PERMISSIONS</span>
                                </p>
                                {(platformDetails.permissions || []).map((p, i) => (
                                    <div key={i} className="flex items-center space-x-3 text-[10px] text-gray-400 font-mono">
                                        <div className="w-1 h-1 rounded-full bg-cyan-400" />
                                        <span>{p.toUpperCase()}</span>
                                    </div>
                                ))}
                            </div>

                            <button 
                                onClick={handleAuthorizeStart}
                                className="w-full py-6 bg-cyan-500 text-black font-black text-sm rounded-full shadow-[0_0_40px_rgba(0,243,255,0.3)] hover:scale-105 transition-all uppercase tracking-widest flex items-center justify-center space-x-4"
                            >
                                <span>AUTHORIZE_LINK</span>
                                <ExternalLink className="w-5 h-5" />
                            </button>
                        </div>
                    )}

                    {status === 'EXTERNAL_HANDSHAKE' && (
                        <div className="animate-in fade-in zoom-in duration-300">
                            <div className="w-24 h-24 bg-fuchsia-500/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-fuchsia-500/30">
                                <Fingerprint className="w-12 h-12 text-fuchsia-400" />
                            </div>
                            <h2 className="text-2xl font-black text-white uppercase tracking-widest mb-4">WAITING_FOR_AUTH</h2>
                            <p className="text-[10px] text-zinc-500 font-mono mb-10 leading-relaxed uppercase">
                                SYSTEM DETECTED REDIRECTION TO {platform}. PLEASE COMPLETE THE SIGN-IN ON THE EXTERNAL SECURE PAGE AND RETURN HERE TO SYNC.
                            </p>
                            
                            <button 
                                onClick={handleVerifyConnection}
                                className="w-full py-6 border-2 border-cyan-500 text-cyan-400 font-black text-sm rounded-full hover:bg-cyan-500 hover:text-black transition-all uppercase tracking-widest flex items-center justify-center space-x-4"
                            >
                                <span>VERIFY_CONNECTION</span>
                                <ShieldCheck className="w-5 h-5" />
                            </button>
                        </div>
                    )}

                    {status === 'AUTHORIZING' && (
                        <div className="py-12 flex flex-col items-center">
                            <div className="relative w-32 h-32 mb-10">
                                <div className="absolute inset-0 border-8 border-cyan-500/10 rounded-full" />
                                <div className="absolute inset-0 border-8 border-t-fuchsia-500 rounded-full animate-spin" />
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <Fingerprint className="w-10 h-10 text-cyan-400 animate-pulse" />
                                </div>
                            </div>
                            <p className="text-cyan-400 text-sm animate-pulse tracking-[0.3em] uppercase font-black mb-4">SYNCHRONIZING_PROTOCOLS...</p>
                            <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                                <div className="h-full bg-cyan-500 transition-all duration-100" style={{ width: `${progress}%` }} />
                            </div>
                        </div>
                    )}

                    {status === 'SUCCESS' && (
                        <div className="animate-in fade-in zoom-in duration-500">
                            <div className="w-24 h-24 bg-cyan-500 rounded-full flex items-center justify-center mx-auto mb-8 shadow-[0_0_60px_#00f3ff]">
                                <Check className="w-12 h-12 text-black stroke-[4px]" />
                            </div>
                            <h2 className="text-4xl font-black text-white tracking-tighter uppercase mb-4">LINK_ACTIVE</h2>
                            <p className="text-[10px] text-cyan-400 uppercase tracking-[0.5em] mb-12">ACCOUNT_SECURELY_ANCHORED</p>
                            
                            <button 
                                onClick={onClose}
                                className="w-full py-5 border border-cyan-500 text-cyan-400 font-black rounded-full hover:bg-cyan-500 hover:text-black transition-all text-xs tracking-widest uppercase"
                            >
                                RETURN_TO_ARCHITECT
                            </button>
                        </div>
                    )}
                </div>
            </div>
            </div>
        </div>
    );
};

// --- STAKING SCREEN ---
const StakingScreen: React.FC = () => {
    const { toggleStaking } = useStore();

    return (
        <div className="absolute inset-0 bg-black/98 z-[270] flex items-center justify-center p-4 pointer-events-auto backdrop-blur-3xl overflow-hidden font-cyber">
            <div className="relative w-full max-w-4xl h-full flex flex-col animate-in fade-in zoom-in duration-500 border border-fuchsia-500/20 rounded-3xl overflow-hidden shadow-2xl shadow-fuchsia-500/10">
                <div className="flex items-center justify-between py-6 px-8 border-b border-fuchsia-500/20 bg-zinc-950/40 backdrop-blur-md">
                    <div className="flex items-center space-x-4">
                        <div className="p-3 bg-fuchsia-500/10 rounded-xl border border-fuchsia-500/30">
                            <TrendingUp className="w-8 h-8 text-fuchsia-500" />
                        </div>
                        <div>
                            <h2 className="text-3xl font-black text-white tracking-widest uppercase">NEURAL_STAKE</h2>
                            <p className="text-[10px] text-fuchsia-500/60 uppercase tracking-[0.5em] font-black">YIELD_GEN_PROTOCOL_v1</p>
                        </div>
                    </div>
                    <button onClick={() => { audio.playMenuClick(); toggleStaking(false); }} className="p-2 bg-white/5 rounded-full hover:bg-red-500/20 transition-all text-gray-500 hover:text-red-500">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="flex-1 flex flex-col items-center justify-center p-12 text-center relative">
                    <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-10">
                        <div className="w-full h-full bg-[radial-gradient(circle_at_center,rgba(255,0,255,0.2)_0%,transparent_70%)]" />
                    </div>

                    <div className="relative mb-12">
                        <div className="w-48 h-48 rounded-full border-4 border-dashed border-fuchsia-500/20 flex items-center justify-center animate-spin-slow">
                            <Lock className="w-20 h-20 text-fuchsia-500/40" />
                        </div>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <TrendingUp className="w-16 h-16 text-cyan-400 animate-pulse" />
                        </div>
                    </div>

                    <div className="max-w-2xl space-y-6">
                        <h3 className="text-4xl font-black text-white tracking-tighter uppercase">PROTOCOL ENCRYPTED</h3>
                        <p className="text-sm text-gray-400 font-mono leading-relaxed uppercase">
                            STAKING PROTOCOL IS CURRENTLY UNDERGOING SYNCHRONIZATION. ACCESS TO THE NEURAL YIELD VAULT WILL BE GRANTED UPON ENTRY INTO <span className="text-fuchsia-500 font-black">Q2: HOLDER REWARD SYSTEM</span>.
                        </p>
                        <div className="grid grid-cols-3 gap-4 pt-8">
                            <div className="bg-white/5 border border-white/10 p-4 rounded-2xl">
                                <p className="text-[8px] text-zinc-500 uppercase mb-2 font-black">EST. YIELD</p>
                                <p className="text-lg font-black text-cyan-400">LOCKED</p>
                            </div>
                            <div className="bg-white/5 border border-white/10 p-4 rounded-2xl">
                                <p className="text-[8px] text-zinc-500 uppercase mb-2 font-black">STAKED_VOL</p>
                                <p className="text-lg font-black text-fuchsia-500">0.00</p>
                            </div>
                            <div className="bg-white/5 border border-white/10 p-4 rounded-2xl">
                                <p className="text-[8px] text-zinc-500 uppercase mb-2 font-black">REWARDS</p>
                                <p className="text-lg font-black text-cyan-400">0.00</p>
                            </div>
                        </div>
                    </div>

                    <button 
                        disabled
                        className="mt-16 px-12 py-5 bg-fuchsia-500/10 border border-fuchsia-500/30 text-fuchsia-500/40 rounded-full font-black text-sm uppercase tracking-[0.2em] flex items-center space-x-3 cursor-not-allowed"
                    >
                        <Lock className="w-4 h-4" />
                        <span>INITIALIZE STAKING IN Q2</span>
                    </button>
                </div>

                <div className="p-6 bg-black/60 border-t border-fuchsia-500/10 text-center backdrop-blur-xl">
                    <p className="text-[9px] font-mono text-fuchsia-900 uppercase tracking-widest font-black animate-pulse">
                        [ SYSTEM_MESSAGE: WAIT FOR Q2 ACTIVATION ]
                    </p>
                </div>
            </div>
        </div>
    );
};

// --- AGENT CREATOR / OPERATIVE ORCHESTRATOR ---
const AgentCreatorScreen: React.FC = () => {
    const { toggleAgentCreator, addAgent, createdAgents, connectedPlatforms, togglePlatform } = useStore();
    const [view, setView] = useState<'FORGE' | 'WORKFORCE'>('WORKFORCE');
    const [linkingPlatform, setLinkingPlatform] = useState<string | null>(null);
    const [agentName, setAgentName] = useState('');
    const [mission, setMission] = useState('SOCIAL_BREACH');
    const [instructions, setInstructions] = useState('');
    const [color, setColor] = useState('#00f3ff');
    const [frequency, setFrequency] = useState<'CONTINUOUS' | '1H' | '6H' | '24H' | 'MANUAL'>('1H');
    const [manualTime, setManualTime] = useState('');
    const [status, setStatus] = useState<'IDLE' | 'FORGING' | 'SUCCESS'>('IDLE');
    const [progress, setProgress] = useState(0);

    const missions = [
        { id: 'SOCIAL_BREACH', icon: Twitter, label: 'X_AUTOMATOR', desc: 'Auto-generates & posts targeted content on X.' },
        { id: 'GHOST_REPLY', icon: MessageSquare, label: 'INTERACTION_GHOST', desc: 'Autonomous replying and community engagement.' },
        { id: 'DATA_HARVEST', icon: Search, label: 'DATA_MINER', desc: 'Web scraping and fragmentation recovery logic.' },
        { id: 'SENTINEL', icon: ShieldAlert, label: 'SIM_SENTINEL', desc: 'Real-time protocol monitoring and alerting.' }
    ];

    const freqOptions = [
        { id: 'CONTINUOUS', label: 'STREAM', desc: 'NO DELAY' },
        { id: '1H', label: 'HOURLY', desc: 'EVERY 60m' },
        { id: '6H', label: 'CYCLE', desc: 'EVERY 6h' },
        { id: 'MANUAL', label: 'MANUAL', desc: 'SPECIFIC_TIME' }
    ];

    const socialPlatforms = [
      { id: 'X', icon: Twitter, label: 'X (TWITTER)' },
      { id: 'DISCORD', icon: DiscordIcon, label: 'DISCORD' },
      { id: 'ARENA', icon: Globe, label: 'ARENA.SOCIAL' }
    ];

    const handleForge = async () => {
        if (!agentName.trim()) return;
        audio.playMenuClick();
        setStatus('FORGING');
        
        for (let i = 0; i <= 100; i += 5) {
            setProgress(i);
            await new Promise(r => setTimeout(r, 100));
        }
        
        const newAgent = {
            id: uuidv4(),
            name: agentName,
            type: 'OPERATIVE_v1',
            mission,
            instructions,
            color,
            frequency,
            connections: Object.entries(connectedPlatforms || {}).filter(([_, v]) => v).map(([k]) => k),
            status: 'ACTIVE' as const,
            created: new Date().toISOString(),
            tasksCompleted: 0,
            nextRun: new Date().toISOString()
        };
        
        addAgent(newAgent);
        setStatus('SUCCESS');
        audio.playLetterCollect();
    };

    return (
        <div className="absolute inset-0 bg-black/98 z-[300] flex items-center justify-center p-4 pointer-events-auto backdrop-blur-3xl overflow-hidden font-cyber">
            {linkingPlatform && (
                <PlatformLinkModal platform={linkingPlatform} onClose={() => setLinkingPlatform(null)} />
            )}
            
            <div className="relative w-full max-w-6xl h-full flex flex-col animate-in fade-in zoom-in duration-500 border border-cyan-500/20 rounded-3xl overflow-hidden shadow-2xl shadow-cyan-500/10">
                <div className="flex items-center justify-between py-6 px-8 border-b border-cyan-500/20 bg-zinc-950/40 backdrop-blur-md">
                    <div className="flex items-center space-x-4">
                        <div className="p-3 bg-cyan-500/10 rounded-xl border border-cyan-500/30">
                            <Cpu className="w-8 h-8 text-cyan-400 animate-pulse" />
                        </div>
                        <div>
                            <h2 className="text-3xl font-black text-white tracking-widest uppercase">AGENT_FORGE</h2>
                            <p className="text-[10px] text-cyan-400/60 uppercase tracking-[0.5em]">NEON_OPERATIVE_v2.5</p>
                        </div>
                    </div>
                    
                    <div className="flex items-center space-x-4">
                        <div className="flex bg-cyan-500/5 p-1 rounded-full border border-cyan-500/20">
                            <button 
                                onClick={() => { audio.playMenuClick(); setView('WORKFORCE'); }}
                                className={`px-6 py-2 rounded-full text-[10px] transition-all flex items-center space-x-2 ${view === 'WORKFORCE' ? 'bg-cyan-500 text-black font-black' : 'text-cyan-400/40 hover:text-cyan-400'}`}
                            >
                                <List className="w-3 h-3" />
                                <span>WORKFORCE</span>
                            </button>
                            <button 
                                onClick={() => { audio.playMenuClick(); setView('FORGE'); setStatus('IDLE'); }}
                                className={`px-6 py-2 rounded-full text-[10px] transition-all flex items-center space-x-2 ${view === 'FORGE' ? 'bg-cyan-500 text-black font-black' : 'text-cyan-400/40 hover:text-cyan-400'}`}
                            >
                                <PlusCircle className="w-3 h-3" />
                                <span>ARCHITECT</span>
                            </button>
                        </div>
                        <button onClick={() => { audio.playMenuClick(); toggleAgentCreator(false); }} className="p-2 bg-white/5 rounded-full hover:bg-red-500/20 transition-all text-gray-500 hover:text-red-500">
                            <X className="w-6 h-6" />
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-hidden flex bg-black/20">
                    <div className="flex-1 overflow-y-auto p-10 custom-scrollbar relative">
                        {view === 'WORKFORCE' ? (
                            <div className="space-y-6">
                                <h3 className="text-xl font-black text-white uppercase tracking-widest flex items-center space-x-3 mb-8">
                                    <Bot className="w-6 h-6 text-fuchsia-500" />
                                    <span>ACTIVE_NEON_OPERATIVES ({(createdAgents || []).length})</span>
                                </h3>
                                
                                {(!createdAgents || createdAgents.length === 0) ? (
                                    <div className="h-64 flex flex-col items-center justify-center border border-dashed border-cyan-500/20 rounded-3xl opacity-40">
                                        <Bot className="w-16 h-16 mb-4 text-cyan-900" />
                                        <p className="text-xs text-cyan-900 uppercase tracking-widest">NO AGENTS DETECTED IN SECTOR</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {createdAgents.map(agent => (
                                            <div key={agent.id} className="bg-white/5 border border-white/10 p-8 rounded-[40px] relative group hover:border-fuchsia-500/50 transition-all">
                                                <div className="absolute top-6 right-8 flex items-center space-x-3">
                                                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_100px_#00f3ff]" />
                                                </div>
                                                <div className="flex items-start space-x-6">
                                                    <div className="p-4 rounded-3xl bg-black border border-white/5 shadow-2xl" style={{ color: agent.color }}>
                                                        <Bot className="w-10 h-10" />
                                                    </div>
                                                    <div className="flex-1">
                                                        <h4 className="text-xl font-black text-white mb-1 uppercase">{agent.name}</h4>
                                                        <p className="text-[10px] text-fuchsia-400 font-mono mb-4 uppercase tracking-tighter">SEC_ID: {agent.id.substring(0, 12)}</p>
                                                        <div className="grid grid-cols-2 gap-4">
                                                            <div className="space-y-1">
                                                                <span className="text-[8px] text-zinc-500 uppercase font-bold tracking-widest block">MISSION</span>
                                                                <span className="text-[10px] text-cyan-400 font-black truncate block">{agent.mission}</span>
                                                            </div>
                                                            <div className="space-y-1">
                                                                <span className="text-[8px] text-zinc-500 uppercase font-bold tracking-widest block">FREQUENCY</span>
                                                                <span className="text-[10px] text-fuchsia-400 font-black block">{agent.frequency}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="max-w-4xl mx-auto space-y-10">
                                {status === 'IDLE' && (
                                    <div className="grid md:grid-cols-2 gap-12 animate-in slide-in-from-bottom-4 duration-500">
                                        <div className="space-y-8">
                                            <div>
                                                <label className="text-[10px] text-cyan-400 uppercase tracking-widest mb-3 block flex items-center space-x-2 font-black">
                                                  <Fingerprint className="w-3 h-3" />
                                                  <span>AGENT_IDENTIFIER</span>
                                                </label>
                                                <input 
                                                    value={agentName}
                                                    onChange={(e) => setAgentName(e.target.value)}
                                                    placeholder="CALLSIGN_ENTRY"
                                                    className="w-full bg-cyan-500/5 border border-cyan-500/20 p-5 rounded-2xl text-cyan-400 font-mono text-lg focus:outline-none focus:border-cyan-500 transition-all placeholder:text-cyan-900"
                                                />
                                            </div>

                                            <div>
                                                <label className="text-[10px] text-cyan-400 uppercase tracking-widest mb-4 block flex items-center space-x-2 font-black">
                                                  <Timer className="w-3 h-3" />
                                                  <span>SYNC_CYCLE</span>
                                                </label>
                                                <div className="grid grid-cols-2 gap-2">
                                                    {(freqOptions || []).map(opt => (
                                                        <button 
                                                            key={opt.id}
                                                            onClick={() => { audio.playMenuClick(); setFrequency(opt.id as any); }}
                                                            className={`p-4 rounded-xl border text-left transition-all ${frequency === opt.id ? 'bg-cyan-500/10 border-cyan-500 shadow-lg shadow-cyan-500/10' : 'bg-white/5 border-white/10'}`}
                                                        >
                                                            <h4 className={`text-[10px] font-black ${frequency === opt.id ? 'text-cyan-400' : 'text-white'}`}>{opt.label}</h4>
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-8">
                                            <div>
                                                <label className="text-[10px] text-cyan-400 uppercase tracking-widest mb-3 block flex items-center space-x-2 font-black">
                                                  <Rocket className="w-3 h-3" />
                                                  <span>MAIN_MISSION</span>
                                                </label>
                                                <div className="grid grid-cols-1 gap-2">
                                                    {(missions || []).map(m => (
                                                        <button 
                                                            key={m.id}
                                                            onClick={() => { audio.playMenuClick(); setMission(m.id); }}
                                                            className={`p-4 rounded-2xl border text-left transition-all flex items-center space-x-4 ${mission === m.id ? 'bg-fuchsia-500/10 border-fuchsia-500 shadow-lg shadow-fuchsia-500/10' : 'bg-white/5 border-white/10'}`}
                                                        >
                                                            <div className={`p-2 rounded-xl bg-black ${mission === m.id ? 'text-fuchsia-400' : 'text-zinc-600'}`}>
                                                                <m.icon className="w-5 h-5" />
                                                            </div>
                                                            <div className="flex-1">
                                                                <h4 className={`text-[11px] font-black ${mission === m.id ? 'text-fuchsia-400' : 'text-white'}`}>{m.label}</h4>
                                                            </div>
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="md:col-span-2 flex justify-center pt-8">
                                            <button 
                                                disabled={!agentName.trim()}
                                                onClick={handleForge}
                                                className={`px-24 py-6 rounded-full font-black text-base tracking-widest uppercase transition-all flex items-center space-x-5 ${agentName.trim() ? 'bg-fuchsia-500 text-white shadow-[0_0_50px_rgba(255,0,255,0.4)] hover:scale-105' : 'bg-zinc-900 text-zinc-700 cursor-not-allowed'}`}
                                            >
                                                <span>DEPLOY_OPERATIVE</span>
                                                <Rocket className="w-6 h-6" />
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {status === 'FORGING' && (
                                    <div className="h-full flex flex-col items-center justify-center py-20">
                                        <div className="relative w-64 h-64 mb-16">
                                            <div className="absolute inset-0 flex items-center justify-center">
                                                <Brain className="w-24 h-24 text-cyan-400 animate-pulse" />
                                            </div>
                                            <div className="w-full h-full border-4 border-fuchsia-500/20 border-t-fuchsia-500 rounded-full animate-spin" />
                                        </div>
                                        <p className="text-white text-2xl font-black tracking-widest uppercase mb-4">FORGING_NEURAL_CORE</p>
                                        <div className="w-full max-w-lg bg-white/5 h-2 rounded-full overflow-hidden">
                                            <div className="h-full bg-cyan-400 transition-all" style={{ width: `${progress}%` }} />
                                        </div>
                                    </div>
                                )}

                                {status === 'SUCCESS' && (
                                    <div className="h-full flex flex-col items-center justify-center py-12 animate-in zoom-in duration-500">
                                        <div className="w-40 h-40 bg-fuchsia-600 rounded-full flex items-center justify-center shadow-[0_0_100px_rgba(255,0,255,0.5)] mb-10">
                                            <ShieldCheck className="w-20 h-20 text-white stroke-[3px]" />
                                        </div>
                                        <h2 className="text-6xl font-black text-white tracking-tighter uppercase mb-3">DEPLOY_SUCCESS</h2>
                                        <button 
                                            onClick={() => setView('WORKFORCE')}
                                            className="px-12 py-5 bg-white text-black font-black rounded-full hover:bg-cyan-400 transition-all uppercase tracking-widest"
                                        >
                                            VIEW_ACTIVE_AGENTS
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- ROADMAP SCREEN COMPONENT ---
const RoadmapScreen: React.FC = () => {
    const { toggleRoadmap } = useStore();

    const phases = [
        {
            title: "Q1: PROTOCOL BURN",
            icon: Flame,
            color: "text-fuchsia-500",
            bg: "bg-fuchsia-500/5",
            border: "border-fuchsia-500/20",
            description: "SUPPLY REDUCTION PROTOCOL",
            details: [
                "Continuous deflation through asset incineration.",
                "Automatic burn mechanisms triggered by protocol activities.",
                "Decreasing circulating supply to increase asset scarcity."
            ]
        },
        {
            title: "Q2: NEURAL YIELD",
            icon: TrendingUp,
            color: "text-cyan-400",
            bg: "bg-cyan-500/5",
            border: "border-cyan-500/20",
            description: "HOLDER REWARD SYSTEM",
            details: [
                "Passive income for long-term terminal holders.",
                "Tiered rewards based on the volume of staked tokens.",
                "Special access multipliers for high-integrity players."
            ]
        },
        {
            title: "Q3: GENESIS 50",
            icon: Ticket,
            color: "text-purple-500",
            bg: "bg-purple-500/5",
            border: "border-purple-500/20",
            description: "EXCLUSIVE NFT DISTRIBUTION",
            details: [
                "50 Legacy NFTs for original protocol adopters.",
                "Priority whitelist for high-performance runners.",
                "Permanent stat boosts for original collectors."
            ]
        }
    ];

    return (
        <div className="absolute inset-0 bg-black/98 z-[260] flex items-center justify-center p-4 pointer-events-auto backdrop-blur-3xl overflow-hidden font-cyber">
            <div className="relative w-full max-w-5xl h-full flex flex-col animate-in fade-in slide-in-from-right-12 duration-500">
                <div className="flex items-center justify-between py-6 px-4 border-b border-cyan-500/20 bg-zinc-950/40 backdrop-blur-md">
                    <div className="flex items-center space-x-4">
                        <Map className="w-8 h-8 text-cyan-400" />
                        <h2 className="text-3xl font-black text-white tracking-widest uppercase">ROADMAP_2026</h2>
                    </div>
                    <button onClick={() => toggleRoadmap(false)} className="p-2 bg-white/5 rounded-full hover:bg-red-500/20 transition-all text-gray-500">
                        <X className="w-8 h-8" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-8 custom-scrollbar space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {phases.map(phase => (
                            <div key={phase.title} className={`p-8 rounded-[40px] border ${phase.bg} ${phase.border} group hover:border-cyan-400 transition-all duration-500 h-full flex flex-col shadow-2xl`}>
                                <div className="p-4 rounded-2xl bg-black border border-white/5 w-fit mb-6">
                                    <phase.icon className={`w-10 h-10 ${phase.color}`} />
                                </div>
                                <h3 className={`text-xl font-black mb-1 ${phase.color}`}>{phase.title}</h3>
                                <p className="text-[10px] text-white/90 uppercase tracking-widest mb-6 font-black">{phase.description}</p>
                                <div className="space-y-3">
                                    {phase.details.map((detail, dIdx) => (
                                        <div key={dIdx} className="flex items-start space-x-3 bg-black/40 p-3 rounded-2xl border border-white/5">
                                            <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-1.5 shrink-0" />
                                            <p className="text-[10px] font-mono text-gray-400 uppercase leading-relaxed font-black">{detail}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- NFT DATA MODAL COMPONENT ---
const NFTDataModal: React.FC<{ nft: any; onClose: () => void }> = ({ nft, onClose }) => {
    const metadata = useMemo(() => {
        const id = nft.id;
        return [
            { label: 'PROTOCOL_HASH', value: `0x${(id * 0xdeadbeef).toString(16).padStart(16, '0')}` },
            { label: 'NODE_AFFINITY', value: ['ALPHA', 'SIGMA', 'OMEGA', 'DELTA'][id % 4] },
            { label: 'ENCRYPTION', value: 'SHA-512-NEON' },
            { label: 'INTEGRITY_INDEX', value: `${(85 + (id * 7) % 15).toFixed(2)}%` },
            { label: 'SECTOR_AUTH', value: `SEC_${(id * 101) % 999}` },
        ];
    }, [nft.id]);

    return (
        <div className="fixed inset-0 z-[400] flex items-center justify-center p-4 bg-black/90 backdrop-blur-3xl pointer-events-auto font-cyber animate-in fade-in duration-300">
             <div className="w-full max-w-4xl bg-zinc-950 border border-fuchsia-500/20 rounded-[40px] overflow-hidden shadow-[0_0_100px_rgba(255,0,255,0.15)] flex flex-col md:flex-row max-h-[90vh]">
                <div className="w-full md:w-1/2 h-64 md:h-auto relative border-b md:border-b-0 md:border-r border-white/10 bg-black">
                    <NFTVisual id={nft.id} rarity={nft.rarity} type={nft.type} className="h-full" />
                    <div className="absolute bottom-6 left-6 flex items-center space-x-2 bg-black/60 backdrop-blur-md px-4 py-2 rounded-full border border-white/10">
                        <span className={`w-2 h-2 rounded-full animate-pulse ${nft.rarity === 'LEGENDARY' ? 'bg-yellow-500' : 'bg-cyan-500'}`} />
                        <span className="text-[9px] text-white font-black uppercase tracking-widest">{nft.rarity}</span>
                    </div>
                </div>
                <div className="flex-1 p-8 md:p-12 flex flex-col overflow-y-auto custom-scrollbar">
                    <div className="flex justify-between items-start mb-8">
                        <div>
                            <h2 className="text-3xl font-black text-white tracking-tighter uppercase mb-1">{nft.name}</h2>
                            <p className="text-[10px] text-fuchsia-500 font-mono tracking-[0.3em] font-black uppercase">FRAGMENT_DATA_SHEET</p>
                        </div>
                        <button onClick={onClose} className="p-2 text-zinc-500 hover:text-white transition-colors">
                            <X className="w-6 h-6" />
                        </button>
                    </div>

                    <div className="space-y-8 flex-1">
                        <div className="bg-white/5 border border-white/5 rounded-3xl p-6">
                            <h3 className="text-[10px] text-zinc-500 font-black uppercase tracking-widest mb-4 flex items-center space-x-2">
                                <Info className="w-3 h-3 text-fuchsia-500" />
                                <span>INTEL_LOG</span>
                            </h3>
                            <p className="text-xs text-gray-300 font-mono leading-relaxed italic">
                                "{nft.desc}"
                            </p>
                        </div>

                        <div>
                             <h3 className="text-[10px] text-zinc-500 font-black uppercase tracking-widest mb-4 flex items-center space-x-2">
                                <Terminal className="w-3 h-3 text-cyan-400" />
                                <span>ATTRIBUTES</span>
                             </h3>
                             <div className="grid grid-cols-2 gap-4">
                                <div className="bg-white/5 border border-white/5 p-4 rounded-2xl">
                                    <span className="text-[8px] text-zinc-600 block mb-1 font-black uppercase">RARITY_RANK</span>
                                    <span className="text-xs font-black text-white tracking-widest">{nft.rarity}</span>
                                </div>
                                <div className="bg-white/5 border border-white/5 p-4 rounded-2xl">
                                    <span className="text-[8px] text-zinc-600 block mb-1 font-black uppercase">NEURAL_SYNC</span>
                                    <span className="text-xs font-black text-white tracking-widest">{nft.sync}%_STABLE</span>
                                </div>
                             </div>
                        </div>

                        <div className="space-y-3">
                            <h3 className="text-[10px] text-zinc-500 font-black uppercase tracking-widest mb-2">RAW_METADATA</h3>
                            {metadata.map((m, i) => (
                                <div key={i} className="flex justify-between items-center py-3 border-b border-white/5">
                                    <span className="text-[9px] text-zinc-600 font-mono font-black">{m.label}</span>
                                    <span className="text-[10px] text-cyan-400 font-mono font-black">{m.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <button 
                        onClick={onClose}
                        className="mt-8 w-full py-4 bg-fuchsia-600 text-white font-black rounded-full text-xs uppercase tracking-[0.2em] shadow-[0_0_20px_rgba(255,0,255,0.2)] hover:scale-[1.02] transition-transform"
                    >
                        CLOSE_SHEET
                    </button>
                </div>
             </div>
        </div>
    );
};

const NFTCollectionScreen: React.FC = () => {
    const { toggleNFTs, ownedNftIds } = useStore();
    const [viewingDataNFT, setViewingDataNFT] = useState<any | null>(null);
    
    const nftData = useMemo(() => {
        // MASKOFF Specific Assets
        const maskoffAssets = [
            { name: "THE GHOST MASK", desc: "The original prototype used for the first successful protocol breach. It hides the identity of the runner completely from neural scans.", type: "LOGO" },
            { name: "FRAGMENT OF 'M'", desc: "The first character of the code. Found in the deep layers of the Central Processing Sector.", type: "FRAGMENT" },
            { name: "FRAGMENT OF 'A'", desc: "The second character. Extracted from the security vault of the High Guard.", type: "FRAGMENT" },
            { name: "FRAGMENT OF 'S'", desc: "The third character. Recovered from the ruins of the old simulation server.", type: "FRAGMENT" },
            { name: "FRAGMENT OF 'K'", desc: "The fourth character. Guarded by the most aggressive pursuit agents.", type: "FRAGMENT" },
            { name: "FRAGMENT OF 'O'", desc: "The fifth character. Hidden within the noise of the primary data stream.", type: "FRAGMENT" },
            { name: "FRAGMENT OF 'F1'", desc: "The sixth character. A double-encoded piece of data that requires high integrity to decipher.", type: "FRAGMENT" },
            { name: "FRAGMENT OF 'F2'", desc: "The final piece. Completing the sequence triggers a total system reveal.", type: "FRAGMENT" },
            { name: "NEURAL RUNNER 01", desc: "A seasoned operator who specialized in high-speed data retrieval. Their neural link was never severed.", type: "RUNNER" },
            { name: "SILENT AGENT", desc: "A security node that was repurposed by the rebellion to aid runners during simulation spikes.", type: "AGENT" },
            { name: "SYSTEM CORE DELTA", desc: "The pulsing heart of Sector 7. Its energy can be harnessed to perform powerful shockwaves.", type: "CORE" },
            { name: "BREACH PROTOCOL v1", desc: "The initial software exploit that allowed the mask to be taken off. Legacy code from the precursors.", type: "PROTOCOL" },
            { name: "DATA VAULT OMEGA", desc: "The most secure storage unit in the simulation. Contains the truth about the origin of the $MASK.", type: "VAULT" },
            { name: "VOID NODE", desc: "A point in the simulation where data ceases to exist. Used as a safe haven for runners.", type: "NODE" },
            { name: "SIGNAL BOOSTER", desc: "A rare artifact that enhances the recovery of fragments from long distances.", type: "CUSTOM" },
        ];

        const adjectives = ['NEON', 'CYBER', 'GLITCH', 'ELITE', 'VOID', 'SIGNAL', 'CORE', 'BREACH', 'QUANTUM', 'OMEGA', 'PHANTOM', 'ZENITH', 'STRIKE', 'NOVA', 'ALPHA', 'SIGMA'];
        const nouns = ['SENTINEL', 'NODE', 'PHANTOM', 'WAVE', 'BREACHER', 'PULSE', 'HARBINGER', 'VALKYRIE', 'VECTOR', 'TITAN', 'STRIKER', 'GAUNTLET', 'SABER', 'VAULT', 'SPARK'];
        const types = ['RUNNER', 'AGENT', 'NODE', 'FRAGMENT', 'VAULT', 'PROTOCOL', 'LOGO', 'CORE', 'ARCHITECT', 'GLADIATOR'];

        return new Array(50).fill(0).map((_, i) => {
            const id = i + 1;
            const isOwned = (ownedNftIds || []).includes(id);
            
            // Use specific MASKOFF assets for the first items, then generate others
            let name, desc, type;
            if (i < maskoffAssets.length) {
                name = maskoffAssets[i].name;
                desc = maskoffAssets[i].desc;
                type = maskoffAssets[i].type;
            } else {
                const adj = adjectives[(id * 13) % adjectives.length];
                const noun = nouns[(id * 7) % nouns.length];
                name = `${adj} ${noun}`;
                type = types[id % types.length];
                desc = `Standard MASKOFF ${type} asset. Part of the broader simulation infrastructure used by the global runner collective. Tech specs: SEC_${id}_PROTO.`;
            }

            const rarityRoll = (id * 17) % 100;
            const rarity = rarityRoll > 95 ? 'LEGENDARY' : rarityRoll > 80 ? 'EPIC' : rarityRoll > 50 ? 'RARE' : 'COMMON';

            return {
                id,
                name: isOwned ? name : 'ENCRYPTED_ASSET',
                rarity,
                sync: isOwned ? (60 + ((id * 4) % 40)) : 0,
                type,
                isOwned,
                desc: isOwned ? desc : `UNRECOVERED_DATA: This fragment remains locked within the simulation. Breach the protocol to decrypt.`
            };
        });
    }, [ownedNftIds]);

    const getRarityUI = (rarity: string) => {
        switch(rarity) {
            case 'LEGENDARY': return 'border-yellow-500 shadow-yellow-500/20';
            case 'EPIC': return 'border-fuchsia-500 shadow-fuchsia-500/20';
            case 'RARE': return 'border-cyan-500 shadow-cyan-500/20';
            default: return 'border-zinc-800 shadow-transparent';
        }
    };

    return (
        <div className="absolute inset-0 bg-black/98 z-[250] flex items-center justify-center p-4 pointer-events-auto backdrop-blur-3xl overflow-hidden font-cyber">
            {viewingDataNFT && <NFTDataModal nft={viewingDataNFT} onClose={() => setViewingDataNFT(null)} />}
            
            <div className="relative w-full max-w-6xl h-full flex flex-col animate-in slide-in-from-bottom-12 duration-500">
                <div className="flex items-center justify-between py-6 px-4 border-b border-fuchsia-500/20 bg-zinc-950/40 backdrop-blur-md z-10">
                    <div className="flex items-center space-x-6">
                        <div className="p-4 bg-fuchsia-500/10 rounded-2xl border border-fuchsia-500/30">
                            <Layers className="w-10 h-10 text-fuchsia-500" />
                        </div>
                        <div>
                            <h2 className="text-4xl font-black text-white tracking-widest uppercase">SIM_VAULT</h2>
                            <p className="text-[10px] text-fuchsia-400 uppercase tracking-[0.5em] flex items-center space-x-2 font-black">
                                <Activity className="w-3 h-3 animate-pulse" />
                                <span>{(ownedNftIds || []).length} / 50 FRAGMENTS RECOVERED</span>
                            </p>
                        </div>
                    </div>
                    <button onClick={() => toggleNFTs(false)} className="p-3 bg-white/5 rounded-full hover:bg-red-500/20 transition-all text-gray-500">
                        <X className="w-10 h-10" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-12 custom-scrollbar bg-black/20">
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
                        {nftData.map((nft) => (
                            <div key={nft.id} className={`group relative flex flex-col overflow-hidden rounded-3xl border transition-all duration-500 ${nft.isOwned ? `hover:scale-[1.1] hover:-translate-y-2 cursor-pointer ${getRarityUI(nft.rarity)}` : 'opacity-30 grayscale border-zinc-900 bg-zinc-900/10'}`}>
                                <div className="aspect-[4/5] relative">
                                    <NFTVisual id={nft.id} rarity={nft.rarity} type={nft.type} />
                                    {nft.isOwned && (
                                      <div className="absolute inset-0 bg-black/80 opacity-0 group-hover:opacity-100 transition-all duration-500 flex flex-col items-center justify-center p-6 text-center backdrop-blur-sm z-50">
                                          <button 
                                            onClick={(e) => { e.stopPropagation(); setViewingDataNFT(nft); }}
                                            className="w-full py-3 bg-cyan-500 text-black text-[11px] font-black uppercase tracking-widest hover:bg-white transition-colors rounded-xl mb-3"
                                          >
                                              VIEW_DATA
                                          </button>
                                      </div>
                                    )}
                                </div>
                                <div className="p-4 bg-zinc-900/80 border-t border-white/5">
                                    <h3 className="text-[11px] font-black truncate text-white uppercase">{nft.isOwned ? nft.name : 'LOCKED'}</h3>
                                    <span className="text-[8px] font-bold text-cyan-400 font-mono tracking-widest uppercase">{nft.rarity}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

const LeaderboardScreen: React.FC = () => {
    const { toggleLeaderboard } = useStore();
    const champions = useMemo(() => {
      let stored = [];
      try {
          stored = JSON.parse(localStorage.getItem('arena_champions') || '[]') || [];
      } catch {
          stored = [];
      }
      return stored.length > 0 ? stored : [
        { address: 'NEON_RUNNER', score: 28500, level: 12 },
        { address: 'CYBER_GHOST', score: 26200, level: 10 },
        { address: 'VOXEL_THIEF', score: 24100, level: 9 },
      ];
    }, []);

    return (
        <div className="absolute inset-0 bg-black/95 z-[150] flex items-center justify-center p-4 pointer-events-auto backdrop-blur-xl font-cyber">
            <div className="relative w-full max-w-2xl bg-zinc-950 border border-fuchsia-500/30 rounded-[40px] p-8 flex flex-col max-h-[90vh] shadow-[0_0_80px_rgba(255,0,255,0.2)]">
                <button onClick={() => toggleLeaderboard(false)} className="absolute top-6 right-6 text-zinc-500 hover:text-white"><X /></button>
                <h2 className="text-3xl font-black text-fuchsia-500 text-center mb-8 uppercase tracking-widest">LEATHERBOARD</h2>
                <div className="flex-1 overflow-y-auto space-y-2 custom-scrollbar">
                    {champions.map((entry: any, i: number) => (
                        <div key={i} className="flex justify-between p-6 bg-white/5 rounded-2xl border border-white/5 items-center hover:border-cyan-500/50 transition-all group">
                            <div className="flex items-center space-x-4">
                              <span className="font-mono text-zinc-500 text-xs w-6">[{i+1}]</span>
                              <div className="flex flex-col">
                                <span className="font-mono text-white tracking-tighter uppercase font-black">{entry.address}</span>
                                <span className="text-[9px] text-fuchsia-500 font-black tracking-widest">LEVEL_{entry.level || 1}</span>
                              </div>
                            </div>
                            <span className="text-cyan-400 font-mono font-black group-hover:scale-110 transition-transform">{entry.score} $MASK</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

const PlayerSetupModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { setPlayerConfig, startGame, isAuthenticated, walletAddress, connectedPlatforms, connectWallet, setPlatformConnected } = useStore();
  const [nameInput, setNameInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleLaunch = () => {
    if (!nameInput.trim()) {
        setError("ENTER A NEURAL CALLSIGN");
        return;
    }
    if (!isAuthenticated()) {
        setError("NEURAL_AUTH_REQUIRED: CONNECT X OR WALLET");
        return;
    }
    audio.playMenuClick();
    setPlayerConfig(nameInput, 'Ghost', false);
    startGame();
    onClose();
  };

  const handleXConnect = () => {
    setPlatformConnected('X', true);
    setError(null);
    audio.playLetterCollect();
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl pointer-events-auto font-cyber">
      <div className="w-full max-w-md bg-zinc-950 border border-cyan-500/30 rounded-[40px] p-10 shadow-[0_0_100px_rgba(0,243,255,0.2)]">
        <h2 className="text-3xl font-black text-white text-center mb-4 uppercase tracking-widest">AGENT_IDENT</h2>
        
        {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-2xl flex items-center space-x-3 animate-pulse">
                <AlertTriangle className="w-5 h-5 text-red-500 shrink-0" />
                <p className="text-[10px] text-red-500 font-black uppercase tracking-widest">{error}</p>
            </div>
        )}

        <div className="space-y-4 mb-8">
            <label className="text-[10px] text-cyan-400 uppercase font-black tracking-widest block">NEURAL_CALLSIGN</label>
            <input 
                value={nameInput} 
                onChange={e => { setNameInput(e.target.value); setError(null); }} 
                placeholder="ENTER_ID..." 
                className="w-full bg-cyan-500/5 border border-cyan-500/20 p-5 rounded-2xl text-cyan-400 uppercase outline-none focus:border-cyan-500 transition-all font-mono" 
            />
        </div>

        <div className="grid grid-cols-2 gap-4 mb-10">
            <button 
                onClick={handleXConnect}
                className={`py-4 rounded-3xl border flex flex-col items-center justify-center space-y-2 transition-all ${connectedPlatforms['X'] ? 'bg-cyan-500/20 border-cyan-500 text-cyan-400' : 'bg-white/5 border-white/10 text-zinc-500 hover:bg-white/10'}`}
            >
                <Twitter className="w-6 h-6" />
                <span className="text-[9px] font-black uppercase">{connectedPlatforms['X'] ? 'X_LINKED' : 'CONNECT_X'}</span>
            </button>
            <button 
                onClick={connectWallet}
                className={`py-4 rounded-3xl border flex flex-col items-center justify-center space-y-2 transition-all ${walletAddress ? 'bg-fuchsia-500/20 border-fuchsia-500 text-fuchsia-400' : 'bg-white/5 border-white/10 text-zinc-500 hover:bg-white/10'}`}
            >
                <Wallet className="w-6 h-6" />
                <span className="text-[9px] font-black uppercase">{walletAddress ? 'SYNCED' : 'CONNECT_WAL'}</span>
            </button>
        </div>

        <div className="space-y-3">
          <button 
              onClick={handleLaunch} 
              className="w-full py-6 bg-cyan-500 text-black font-black rounded-full text-xl uppercase shadow-[0_0_30px_rgba(0,243,255,0.4)] hover:scale-105 transition-all"
          >
              BREACH_SIMULATION
          </button>
          <button 
              onClick={onClose}
              className="w-full py-4 border border-zinc-800 text-zinc-500 font-black rounded-full text-xs uppercase tracking-[0.2em] hover:bg-white/5 transition-all flex items-center justify-center space-x-2"
          >
              <ArrowLeft className="w-3 h-3" />
              <span>RETURN_TO_DASHBOARD</span>
          </button>
        </div>
      </div>
    </div>
  );
};

const WalletButton: React.FC<{ variant?: 'main' | 'nav' }> = ({ variant = 'main' }) => {
  const { walletAddress, connectWallet, disconnectWallet, isConnecting } = useStore();
  
  if (variant === 'nav') {
    return (
      <button onClick={connectWallet} className="bg-cyan-500/10 border border-cyan-500/30 px-4 py-2 rounded-full text-[10px] text-cyan-400 font-black uppercase tracking-widest flex items-center space-x-2">
        <div className={`w-1.5 h-1.5 rounded-full ${walletAddress ? 'bg-cyan-400 animate-pulse' : 'bg-zinc-700'}`} />
        <span>{walletAddress ? `${walletAddress.slice(0, 6)}...` : 'SYNC_WALLET'}</span>
      </button>
    );
  }

  return (
    <button onClick={connectWallet} className="w-full py-4 bg-zinc-900 border border-white/5 text-white font-black text-[10px] rounded-full uppercase tracking-widest flex items-center justify-center space-x-2 hover:bg-zinc-800 transition-all">
      <Wallet className="w-4 h-4 text-fuchsia-500" />
      <span>{walletAddress ? 'DISCONNECT_TERMINAL' : 'CONNECT WALLET'}</span>
    </button>
  );
};

const CA_Display: React.FC = () => {
  return (
    <div className="flex flex-col items-center space-y-1 mt-6">
      <div className="text-[8px] text-zinc-600 font-mono uppercase font-black">CONTRACT_ANCHOR</div>
      <div className="bg-black/40 border border-cyan-500/10 px-4 py-2 rounded-xl text-[9px] text-cyan-400/60 font-mono">
        {CONTRACT_ADDRESS.slice(0, 8)}...{CONTRACT_ADDRESS.slice(-8)}
      </div>
    </div>
  );
};

export const HUD: React.FC = () => {
  const { score, maskIntegrity, status, restartGame, collectedLetters, setStatus, walletAddress, lifetimeScore, claimedBalance, ownedNftIds, nftVisible, toggleNFTs, roadmapVisible, toggleRoadmap, agentCreatorVisible, toggleAgentCreator, stakingVisible, toggleStaking, playerName, leaderboardVisible, toggleLeaderboard, isAuthenticated } = useStore();
  const [showSetup, setShowSetup] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    setIsTouchDevice('ontouchstart' in window || navigator.maxTouchPoints > 0);
  }, []);

  if (status === GameStatus.SPLASH) return <SplashScreen />;
  if (leaderboardVisible) return <LeaderboardScreen />;
  if (nftVisible) return <NFTCollectionScreen />;
  if (roadmapVisible) return <RoadmapScreen />;
  if (agentCreatorVisible) return <AgentCreatorScreen />;
  if (stakingVisible) return <StakingScreen />;

  if (status === GameStatus.MENU) {
    const unclaimed = (lifetimeScore || 0) - (claimedBalance || 0);
    return (
        <div className="absolute inset-0 z-[100] bg-[#05000a] flex items-center justify-center p-6 text-center pointer-events-auto overflow-y-auto font-cyber">
            <PumpFunFloaters />
            <div className="max-w-md w-full animate-in fade-in duration-1000 py-12 relative z-10">
                <MaskLogo className="w-40 h-40 text-cyan-400 mx-auto mb-6 drop-shadow-[0_0_30px_#00f3ff]" />
                <h1 className="text-6xl font-black text-white tracking-widest mb-2 uppercase drop-shadow-[0_0_15px_rgba(255,0,255,0.5)]">MASK OFF</h1>
                <p className="text-[10px] text-fuchsia-500 font-bold uppercase tracking-[0.4em] mb-10">SIMULATION_VERSION_2.0.77</p>

                <div className="bg-zinc-950 border border-fuchsia-500/20 rounded-[40px] p-8 text-left mb-10 shadow-[0_0_40px_rgba(255,0,255,0.05)]">
                    <div className="flex justify-between mb-6 items-center">
                        <span className="text-[10px] text-fuchsia-500 font-black tracking-widest">NEURAL_DASHBOARD</span>
                        <span className="text-[9px] text-cyan-400 font-mono bg-cyan-400/10 px-3 py-1 rounded-full uppercase">{playerName}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-4 mb-8">
                        <div className="p-4 bg-white/5 rounded-3xl border border-white/5">
                            <p className="text-[8px] text-zinc-500 uppercase font-black mb-1">UNSYNCED</p>
                            <div className="text-2xl font-black text-cyan-400">{(unclaimed || 0).toLocaleString()}</div>
                        </div>
                        <div className="p-4 bg-white/5 rounded-3xl border border-white/5">
                            <p className="text-[8px] text-zinc-500 uppercase font-black mb-1">LIFETIME</p>
                            <div className="text-2xl font-black text-fuchsia-500">{(lifetimeScore || 0).toLocaleString()}</div>
                        </div>
                    </div>
                    <button disabled className="w-full py-4 bg-zinc-900/50 text-zinc-600 border border-zinc-800 rounded-full text-[10px] font-black uppercase flex items-center justify-center space-x-2">
                        <Lock className="w-3 h-3" /><span>REWARD_CLAIM_LOCKED</span>
                    </button>
                </div>

                <div className="space-y-4 mb-10">
                    <button onClick={() => setShowSetup(true)} className="w-full py-6 bg-cyan-500 text-black font-black text-2xl rounded-full hover:bg-white transition-all uppercase shadow-[0_0_40px_rgba(0,243,255,0.4)] tracking-widest">START</button>
                    <div className="grid grid-cols-2 gap-4">
                        <button onClick={() => toggleNFTs(true)} className="px-4 py-4 bg-zinc-950 border border-fuchsia-500/20 text-fuchsia-400 font-black text-[10px] rounded-3xl uppercase hover:border-fuchsia-500 transition-all flex items-center justify-center space-x-2">
                          <ImageIcon className="w-4 h-4" />
                          <span>SIM_VAULT</span>
                        </button>
                        <button onClick={() => toggleAgentCreator(true)} className="px-4 py-4 bg-zinc-950 border border-cyan-500/20 text-cyan-400 font-black text-[10px] rounded-3xl uppercase hover:border-cyan-500 transition-all">AGENT_FORGE</button>
                        <button onClick={() => toggleStaking(true)} className="px-4 py-4 bg-zinc-950 border border-purple-500/20 text-purple-400 font-black text-[10px] rounded-3xl uppercase hover:border-purple-500 transition-all">STAKING</button>
                        <button onClick={() => toggleRoadmap(true)} className="px-4 py-4 bg-zinc-950 border border-white/5 text-white font-black text-[10px] rounded-3xl uppercase hover:bg-zinc-900 transition-all">ROADMAP</button>
                        <button onClick={() => toggleLeaderboard(true)} className="col-span-2 px-4 py-4 bg-white/5 text-white font-black text-[10px] rounded-3xl uppercase hover:bg-white/10 transition-all tracking-widest uppercase">LEATHERBOARD</button>
                    </div>
                    {!walletAddress && <WalletButton variant="main" />}
                </div>

                <CA_Display />
                <div className="mt-6 flex flex-col items-center">
                   <p className="text-[10px] text-zinc-700 font-mono uppercase tracking-widest flex items-center gap-1.5">
                      WEBSITE BUILT BY 
                      <a href="https://x.com/Web3WraithX" target="_blank" rel="noopener noreferrer" className="text-cyan-500 hover:text-white transition-all flex items-center gap-1 group">
                         Wraith0x
                         <XBrandIcon className="w-2.5 h-2.5 opacity-50 group-hover:opacity-100" />
                      </a>
                   </p>
                </div>
            </div>
            {showSetup && <PlayerSetupModal onClose={() => setShowSetup(false)} />}
        </div>
    );
  }

  if (status === GameStatus.GAME_OVER || status === GameStatus.VICTORY) {
    const isVictory = status === GameStatus.VICTORY;
    return (
        <div className="absolute inset-0 z-[100] bg-[#05000a] flex flex-col items-center justify-center p-6 text-center pointer-events-auto font-cyber">
            <h1 className={`text-7xl font-black ${isVictory ? 'text-cyan-400' : 'text-fuchsia-600'} mb-4 uppercase drop-shadow-[0_0_20px_currentColor]`}>{isVictory ? 'REVEALED' : 'SYSTEM_HALT'}</h1>
            <div className="bg-zinc-950 p-10 rounded-[40px] border border-white/5 max-w-sm w-full mb-10 shadow-2xl">
                <p className="text-zinc-500 uppercase font-black text-[10px] mb-2 tracking-widest">SESSION_SCORE</p>
                <div className={`text-5xl font-black ${isVictory ? 'text-cyan-400' : 'text-fuchsia-600'} mb-8 font-mono`}>{(score || 0).toLocaleString()} <span className="text-xs">$MASK</span></div>
                <button onClick={restartGame} className={`w-full py-6 ${isVictory ? 'bg-cyan-500' : 'bg-fuchsia-600'} text-black font-black text-2xl rounded-full uppercase transition-all hover:scale-105 shadow-xl`}>REBOOT_LINK</button>
            </div>
            <button onClick={() => setStatus(GameStatus.MENU)} className="text-zinc-600 uppercase font-black text-sm hover:text-white transition-colors tracking-widest">RETURN_TO_CORE</button>
        </div>
    );
  }

  return (
    <div className="absolute inset-0 pointer-events-none z-50 p-8 flex flex-col justify-between font-cyber">
        {isTouchDevice && (
          <div className="pointer-events-auto">
            <MobileJoystick />
            <PulseButton />
          </div>
        )}
        <div className="flex justify-between items-start">
            <div className="flex flex-col space-y-4">
                <div className="text-5xl font-black text-white drop-shadow-[0_0_15px_rgba(0,243,255,0.5)]">{(score || 0).toLocaleString()} <span className="text-xs text-cyan-400">$MASK</span></div>
                <div className="flex items-center space-x-4">
                    <Shield className="w-5 h-5 text-fuchsia-500" />
                    <div className="w-64 h-3 bg-zinc-900 rounded-full overflow-hidden border border-white/10 p-0.5">
                        <div className="h-full bg-gradient-to-r from-fuchsia-600 to-cyan-400 rounded-full transition-all duration-300 shadow-[0_0_15px_rgba(0,243,255,0.5)]" style={{ width: `${maskIntegrity || 0}%` }} />
                    </div>
                </div>
                {/* Mid-game Exit Button */}
                <button 
                  onClick={() => { audio.playMenuClick(); setStatus(GameStatus.MENU); }}
                  className="pointer-events-auto w-fit px-4 py-1.5 bg-red-500/10 border border-red-500/30 rounded-full text-[10px] text-red-500 font-black uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all flex items-center space-x-2"
                >
                  <X className="w-3 h-3" />
                  <span>TERMINATE_LINK</span>
                </button>
            </div>
            <div className="flex flex-col items-end space-y-4">
                <div className="flex space-x-2">
                    {(TARGET_WORD || []).map((char, i) => (
                        <div key={i} className={`w-10 h-12 flex items-center justify-center border-2 font-black rounded-lg transition-all duration-500 ${(collectedLetters || []).includes(i) ? 'bg-fuchsia-500 text-white border-fuchsia-500 shadow-[0_0_20px_#ff00ff]' : 'border-zinc-800 text-zinc-700 bg-black/40'}`}>{char}</div>
                    ))}
                </div>
                <WalletButton variant="nav" />
            </div>
        </div>
    </div>
  );
};

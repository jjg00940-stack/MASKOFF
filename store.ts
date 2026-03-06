
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import { create } from 'zustand';
import { GameStatus, TARGET_WORD } from './types';

interface CustomAgent {
  id: string;
  name: string;
  type: string;
  mission: string;
  instructions: string;
  color: string;
  status: 'IDLE' | 'ACTIVE' | 'DEPLOYING';
  created: string;
  tasksCompleted: number;
  connections: string[]; // ['X', 'DISCORD', 'TELEGRAM']
  frequency: 'CONTINUOUS' | '1H' | '6H' | '24H' | 'MANUAL';
  nextRun: string;
}

interface PlayerStats {
  lifetimeScore: number;
  claimedBalance: number;
  playCount: number;
  history: { score: number; date: string; level: number }[];
  ownedNftIds: number[];
}

interface GameState {
  status: GameStatus;
  score: number;
  maskIntegrity: number;
  collectedLetters: number[]; 
  level: number;
  gemsCollected: number;
  
  // Player names & Mode
  playerName: string;
  player2Name: string;
  isMultiplayer: boolean;
  setupComplete: boolean;

  // Persistent Stats
  lifetimeScore: number;
  claimedBalance: number;
  playHistory: { score: number; date: string; level: number }[];
  ownedNftIds: number[];

  // Mobile Controls
  mobileMovement: { x: number; z: number };
  setMobileMovement: (x: number, z: number) => void;

  // Custom Agents
  createdAgents: CustomAgent[];
  addAgent: (agent: CustomAgent) => void;
  
  // Platform Connections (Mock status)
  connectedPlatforms: Record<string, boolean>;
  togglePlatform: (platform: string) => void;
  setPlatformConnected: (platform: string, connected: boolean) => void;

  // Wallet state
  walletAddress: string | null;
  isConnecting: boolean;

  // Actions
  startGame: () => void;
  restartGame: () => void;
  damageMask: (amount: number) => void;
  repairMask: (amount: number) => void;
  addScore: (amount: number) => void;
  collectGem: (value: number) => void;
  collectLetter: (index: number) => void;
  setStatus: (status: GameStatus) => void;
  setPlayerConfig: (name: string, name2: string, multi: boolean) => void;
  
  // Wallet Actions
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  claimTokens: () => Promise<boolean>;
  addDebugScore: (amount: number) => void;

  // UI States
  nftVisible: boolean;
  toggleNFTs: (visible: boolean) => void;
  toggleLeaderboard: (visible: boolean) => void;
  leaderboardVisible: boolean;
  roadmapVisible: boolean;
  toggleRoadmap: (visible: boolean) => void;
  agentCreatorVisible: boolean;
  toggleAgentCreator: (visible: boolean) => void;
  stakingVisible: boolean;
  toggleStaking: (visible: boolean) => void;

  // Logic
  buyItem: (type: 'PULSE' | 'REPAIR' | 'CAPACITY', cost: number) => boolean;
  recordHighScore: () => void;
  loadPlayerStats: (name: string) => void;
  unlockNft: (id: number) => void;
  isAuthenticated: () => boolean;
}

export const useStore = create<GameState>((set, get) => ({
  status: GameStatus.SPLASH,
  score: 0,
  maskIntegrity: 100,
  collectedLetters: [],
  level: 1,
  gemsCollected: 0,
  playerName: 'Runner',
  player2Name: 'Ghost',
  isMultiplayer: false,
  setupComplete: false,
  walletAddress: null,
  isConnecting: false,
  leaderboardVisible: false,
  nftVisible: false,
  roadmapVisible: false,
  agentCreatorVisible: false,
  stakingVisible: false,
  lifetimeScore: 0,
  claimedBalance: 0,
  playHistory: [],
  // Unlock all 50 NFTs by default
  ownedNftIds: Array.from({ length: 50 }, (_, i) => i + 1),
  createdAgents: [],
  mobileMovement: { x: 0, z: 0 },
  setMobileMovement: (x, z) => set({ mobileMovement: { x, z } }),
  connectedPlatforms: {
    'X': false,
    'DISCORD': false,
    'TELEGRAM': false,
    'ARENA': true // Always true for the ecosystem
  },

  isAuthenticated: () => {
    const { walletAddress, connectedPlatforms } = get();
    return !!walletAddress || !!connectedPlatforms['X'];
  },

  togglePlatform: (platform) => set((state) => ({
    connectedPlatforms: {
      ...state.connectedPlatforms,
      [platform]: !state.connectedPlatforms[platform]
    }
  })),

  setPlatformConnected: (platform, connected) => set((state) => ({
    connectedPlatforms: {
      ...state.connectedPlatforms,
      [platform]: connected
    }
  })),

  addAgent: (agent) => set((state) => ({ createdAgents: [agent, ...(state.createdAgents || [])] })),

  loadPlayerStats: (name) => {
    const statsKey = `maskoff_stats_${name.toLowerCase()}`;
    const stored = localStorage.getItem(statsKey);
    if (stored) {
      try {
        const parsed = JSON.parse(stored) || {};
        const loadedNfts = parsed.ownedNftIds || [];
        const fullCollection = Array.from({ length: 50 }, (_, i) => i + 1);
        const mergedNfts = Array.from(new Set([...fullCollection, ...loadedNfts]));

        set({ 
          lifetimeScore: parsed.lifetimeScore || 0, 
          claimedBalance: parsed.claimedBalance || 0,
          playHistory: parsed.history || [],
          ownedNftIds: mergedNfts
        });
      } catch (e) {
        console.error("Failed to parse player stats", e);
        set({ lifetimeScore: 0, claimedBalance: 0, playHistory: [], ownedNftIds: Array.from({ length: 50 }, (_, i) => i + 1) });
      }
    } else {
      set({ lifetimeScore: 0, claimedBalance: 0, playHistory: [], ownedNftIds: Array.from({ length: 50 }, (_, i) => i + 1) });
    }
  },

  setPlayerConfig: (name, name2, multi) => {
    set({ 
      playerName: name || 'Runner', 
      player2Name: name2 || 'Ghost', 
      isMultiplayer: multi,
      setupComplete: true 
    });
    get().loadPlayerStats(name || 'Runner');
  },

  addDebugScore: (amount) => {
    const { playerName } = get();
    const statsKey = `maskoff_stats_${playerName.toLowerCase()}`;
    const currentStatsRaw = localStorage.getItem(statsKey);
    let currentStats: PlayerStats;
    try {
        currentStats = currentStatsRaw ? JSON.parse(currentStatsRaw) : null;
        if (!currentStats) throw new Error();
    } catch {
        currentStats = { lifetimeScore: 0, claimedBalance: 0, playCount: 0, history: [], ownedNftIds: Array.from({ length: 50 }, (_, i) => i + 1) };
    }
    
    currentStats.lifetimeScore = (currentStats.lifetimeScore || 0) + amount;
    localStorage.setItem(statsKey, JSON.stringify(currentStats));
    set({ lifetimeScore: currentStats.lifetimeScore });
  },

  startGame: () => {
    const { isAuthenticated } = get();
    if (!isAuthenticated()) return;
    set({ 
      status: GameStatus.PLAYING, 
      score: 0, 
      maskIntegrity: 100,
      collectedLetters: [],
      level: 1,
      gemsCollected: 0,
      mobileMovement: { x: 0, z: 0 }
    });
  },

  restartGame: () => {
    const { isAuthenticated } = get();
    if (!isAuthenticated()) return;
    set({ 
      status: GameStatus.PLAYING, 
      score: 0, 
      maskIntegrity: 100,
      collectedLetters: [],
      level: 1,
      gemsCollected: 0,
      mobileMovement: { x: 0, z: 0 }
    });
  },

  damageMask: (amount) => {
    const next = Math.max(0, get().maskIntegrity - amount);
    set({ maskIntegrity: next });
    if (next <= 0) {
      set({ status: GameStatus.GAME_OVER });
      get().recordHighScore();
    }
  },

  repairMask: (amount) => set(state => ({ maskIntegrity: Math.min(100, state.maskIntegrity + amount) })),

  addScore: (amount) => set((state) => ({ score: state.score + amount })),
  
  collectGem: (value) => set((state) => ({ 
    score: state.score + value, 
    gemsCollected: state.gemsCollected + 1 
  })),

  collectLetter: (index) => {
    const { collectedLetters } = get();
    if (!collectedLetters.includes(index)) {
      const newLetters = [...collectedLetters, index];
      set({ collectedLetters: newLetters });
      if (newLetters.length === TARGET_WORD.length) {
        set({ status: GameStatus.VICTORY });
        get().recordHighScore();
      }
    }
  },

  unlockNft: (id) => {
    const { ownedNftIds, playerName } = get();
    const currentOwned = ownedNftIds || [];
    if (currentOwned.includes(id)) return;

    const newOwned = [...currentOwned, id];
    set({ ownedNftIds: newOwned });

    // Update persistent storage immediately
    const statsKey = `maskoff_stats_${playerName.toLowerCase()}`;
    const currentStatsRaw = localStorage.getItem(statsKey);
    if (currentStatsRaw) {
      try {
        const currentStats: PlayerStats = JSON.parse(currentStatsRaw);
        if (currentStats) {
            currentStats.ownedNftIds = newOwned;
            localStorage.setItem(statsKey, JSON.stringify(currentStats));
        }
      } catch {}
    }
  },

  recordHighScore: () => {
    const { score, playerName, isMultiplayer, player2Name, status, ownedNftIds, level } = get();
    if (score <= 0) return;

    let scores = [];
    try {
        scores = JSON.parse(localStorage.getItem('arena_champions') || '[]') || [];
    } catch {
        scores = [];
    }

    const nameStr = isMultiplayer ? `${playerName} & ${player2Name}` : playerName;
    const newEntry = { address: nameStr, score, level, date: new Date().toISOString() };
    const updated = [...scores, newEntry].sort((a, b) => b.score - a.score).slice(0, 20);
    localStorage.setItem('arena_champions', JSON.stringify(updated));

    const statsKey = `maskoff_stats_${playerName.toLowerCase()}`;
    const currentStatsRaw = localStorage.getItem(statsKey);
    let currentStats: PlayerStats;
    try {
        currentStats = currentStatsRaw ? JSON.parse(currentStatsRaw) : null;
        if (!currentStats) throw new Error();
    } catch {
        currentStats = { lifetimeScore: 0, claimedBalance: 0, playCount: 0, history: [], ownedNftIds: Array.from({ length: 50 }, (_, i) => i + 1) };
    }
    
    let newlyOwnedNfts = [...(currentStats.ownedNftIds || [])];
    if (status === GameStatus.VICTORY) {
      const pool = Array.from({ length: 50 }, (_, i) => i + 1);
      const unowned = pool.filter(id => !newlyOwnedNfts.includes(id));
      if (unowned.length > 0) {
        const awardedId = unowned[Math.floor(Math.random() * unowned.length)];
        newlyOwnedNfts.push(awardedId);
      }
    }

    const newStats: PlayerStats = {
      lifetimeScore: (currentStats.lifetimeScore || 0) + score,
      claimedBalance: currentStats.claimedBalance || 0,
      playCount: (currentStats.playCount || 0) + 1,
      history: [{ score, level, date: new Date().toISOString() }, ...(currentStats.history || [])].slice(0, 50),
      ownedNftIds: newlyOwnedNfts
    };
    
    localStorage.setItem(statsKey, JSON.stringify(newStats));
    set({ 
      lifetimeScore: newStats.lifetimeScore, 
      playHistory: newStats.history,
      ownedNftIds: newStats.ownedNftIds
    });
  },

  claimTokens: async () => {
    const { lifetimeScore, claimedBalance, playerName, walletAddress } = get();
    const unclaimed = (lifetimeScore || 0) - (claimedBalance || 0);
    if (unclaimed < 100000 || !walletAddress) return false;

    await new Promise(r => setTimeout(r, 2000));
    const statsKey = `maskoff_stats_${playerName.toLowerCase()}`;
    const currentStatsRaw = localStorage.getItem(statsKey);
    if (!currentStatsRaw) return false;

    try {
        const currentStats: PlayerStats = JSON.parse(currentStatsRaw);
        if (!currentStats) return false;
        currentStats.claimedBalance = currentStats.lifetimeScore;
        localStorage.setItem(statsKey, JSON.stringify(currentStats));
        set({ claimedBalance: currentStats.claimedBalance });
        return true;
    } catch {
        return false;
    }
  },

  connectWallet: async () => {
    set({ isConnecting: true });
    if ((window as any).ethereum) {
        try {
            const ethereum = (window as any).ethereum;
            const accounts = await ethereum.request({ method: 'eth_requestAccounts' });
            set({ walletAddress: accounts[0], isConnecting: false });
            return;
        } catch (error) { console.error(error); }
    }
    await new Promise(r => setTimeout(r, 1000));
    set({ walletAddress: '0x71C7...8976F', isConnecting: false });
  },

  disconnectWallet: () => set({ walletAddress: null }),

  buyItem: (type, cost) => {
    const { score } = get();
    if (score >= cost) {
      set({ score: score - cost });
      if (type === 'REPAIR') get().repairMask(50);
      return true;
    }
    return false;
  },

  // Fix: Removed duplicate toggleLeaderboard property in store
  toggleLeaderboard: (visible) => set({ leaderboardVisible: visible }),
  toggleNFTs: (visible) => set({ nftVisible: visible }),
  toggleRoadmap: (visible) => set({ roadmapVisible: visible }),
  toggleAgentCreator: (visible) => set({ agentCreatorVisible: visible }),
  toggleStaking: (visible) => set({ stakingVisible: visible }),
  setStatus: (status) => set({ status }),
}));

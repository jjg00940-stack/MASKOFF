
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

export enum GameStatus {
  SPLASH = 'SPLASH',
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  SHOP = 'SHOP',
  GAME_OVER = 'GAME_OVER',
  VICTORY = 'VICTORY'
}

export enum ObjectType {
  ENEMY = 'ENEMY',
  GEM = 'GEM',
  LETTER = 'LETTER',
  PULSE_WAVE = 'PULSE_WAVE'
}

export interface GameObject {
  id: string;
  type: ObjectType;
  position: [number, number, number];
  active: boolean;
  value?: string;
  color?: string;
  targetIndex?: number;
  points?: number;
  velocity?: [number, number, number];
  health?: number;
  name?: string;
}

export interface ShopItem {
  id: string;
  name: string;
  description: string;
  cost: number;
  icon: any;
  oneTime?: boolean;
}

export const ARENA_SIZE = 25;
export const PLAYER_SPEED = 15;
export const ENEMY_SPEED_BASE = 5.5; 

export const TARGET_WORD = ['M', 'A', 'S', 'K', 'O', 'F', 'F'];

export const TARGET_COLORS = [
    '#00f3ff', // Cyan
    '#ff00ff', // Magenta
    '#7000ff', // Purple
    '#00ff9f', // Neo Green
    '#ff0055', // Hot Pink
    '#ffae00', // Neon Orange
    '#00f3ff', // Back to Cyan
];

export const PRIMARY_GREEN = '#00f3ff'; // Repurposed as PRIMARY_NEON_CYAN
export const SECONDARY_NEON = '#ff00ff'; // Neon Magenta/Fuchsia
export const CONTRACT_ADDRESS = '0xc38FBf5059a353801311aF7136688057789B6481';

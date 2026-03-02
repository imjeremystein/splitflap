export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
export type AnimationSpeed = 'normal' | 'fast';
export type OpenCount = 1 | 2 | 3 | 4;

export interface Prize {
  id: string;
  name: string;
  imageUrl: string;
  thumbnailUrl?: string;
  rarity: Rarity;
  creditValue: number;
  weight: number;
}

export interface PrizePool {
  id: string;
  prizes: Prize[];
  totalWeight: number;
}

export interface Box {
  id: string;
  name: string;
  creditCost: number;
  prizePoolId: string;
  imageUrl: string;
  theme: { accentColor: string; glowColor: string };
}

export interface OpenRecord {
  id: string;
  timestamp: number;
  boxId: string;
  outcomes: Prize[];
  totalValue: number;
  mode: 'demo' | 'prod';
}

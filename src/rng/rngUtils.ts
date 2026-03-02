import type { Prize, PrizePool } from '@/types/domain';

export function createSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return function mulberry32() {
    s += 0x6d2b79f5;
    let z = s;
    z = Math.imul(z ^ (z >>> 15), z | 1);
    z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
    return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
  };
}

export function weightedSample(pool: PrizePool, rng: () => number): Prize {
  const roll = rng() * pool.totalWeight;
  let cumulative = 0;
  for (const prize of pool.prizes) {
    cumulative += prize.weight;
    if (roll < cumulative) return prize;
  }
  return pool.prizes[pool.prizes.length - 1]!;
}

export function computeTotalWeight(prizes: Prize[]): number {
  return prizes.reduce((sum, p) => sum + p.weight, 0);
}

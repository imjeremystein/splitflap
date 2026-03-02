import type { AnimationSpeed } from '@/types/domain';

export const DECEL_CURVES: Record<AnimationSpeed, number[]> = {
  normal: [120, 200, 350, 600],
  fast: [60, 100, 180],
};

export const CYCLE_FLIP_DURATION: Record<AnimationSpeed, number> = {
  normal: 120,
  fast: 60,
};

export const LOCK_STAGGER_MS: Record<AnimationSpeed, number> = {
  normal: 150,
  fast: 80,
};

export const MIN_CYCLE_DURATION_MS: Record<AnimationSpeed, number> = {
  normal: 2000,
  fast: 1000,
};

export const API_TIMEOUT_MS = 5000;

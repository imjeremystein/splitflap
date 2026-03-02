import { executeFlip, type FlipElements } from './flipEngine';
import type { AnimationSpeed } from '@/types/domain';
import { CYCLE_FLIP_DURATION, DECEL_CURVES } from './decelCurves';

export interface CycleOptions {
  els: FlipElements;
  imageUrls: string[];
  speed: AnimationSpeed;
  initialUrl: string;
  /** Return false to stop cycling after the current flip completes. */
  shouldContinue: () => boolean;
  /** Called after each flip with the new current URL (for external state tracking). */
  onSwap?: (url: string) => void;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]!;
}

/**
 * Self-sustaining async cycling loop.
 * Resolves (returning the final currentUrl) when shouldContinue() returns false.
 */
export async function runCyclingLoop(opts: CycleOptions): Promise<string> {
  const { els, imageUrls, speed, shouldContinue, onSwap } = opts;
  const flipMs = CYCLE_FLIP_DURATION[speed];
  let currentUrl = opts.initialUrl;

  while (shouldContinue()) {
    const nextUrl = pickRandom(imageUrls);
    const tl = executeFlip(els, currentUrl, nextUrl, flipMs);
    await tl;
    currentUrl = nextUrl;
    onSwap?.(currentUrl);
  }

  return currentUrl;
}

export interface DecelOptions {
  els: FlipElements;
  imageUrls: string[];
  speed: AnimationSpeed;
  initialUrl: string;
  onSwap?: (url: string) => void;
}

/**
 * Deceleration sequence: runs a fixed number of flips with ramping durations,
 * landing on targetUrl at the final flip.
 */
export async function runDecelSequence(
  opts: DecelOptions,
  targetUrl: string
): Promise<void> {
  const { els, imageUrls, speed, onSwap } = opts;
  const curve = DECEL_CURVES[speed];
  let currentUrl = opts.initialUrl;

  for (let i = 0; i < curve.length; i++) {
    const isLast = i === curve.length - 1;
    const nextUrl = isLast ? targetUrl : pickRandom(imageUrls);
    const tl = executeFlip(els, currentUrl, nextUrl, curve[i]!);
    await tl;
    currentUrl = nextUrl;
    onSwap?.(currentUrl);
  }
}

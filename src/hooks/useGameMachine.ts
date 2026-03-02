import { useRef, useCallback } from 'react';
import { useGameStore } from '@/store/gameStore';
import type { RngProvider } from '@/rng/types';
import type { ReelRowHandle } from '@/components/ReelRow/ReelRow';
import { MIN_CYCLE_DURATION_MS, API_TIMEOUT_MS } from '@/animation/decelCurves';
import { telemetry } from '@/lib/telemetry';

interface UseGameMachineOptions {
  rngProvider: RngProvider;
  reelRef: React.RefObject<ReelRowHandle | null>;
  imagePool: string[];
}

export function useGameMachine({ rngProvider, reelRef, imagePool }: UseGameMachineOptions) {
  const actions = useGameStore((s) => s.actions);
  const openCount = useGameStore((s) => s.openCount);
  const speed = useGameStore((s) => s.speed);
  const activeBox = useGameStore((s) => s.activeBox);
  const phase = useGameStore((s) => s.phase);

  const idempotencyKeyRef = useRef(crypto.randomUUID());

  const rotateKey = useCallback(() => {
    idempotencyKeyRef.current = crypto.randomUUID();
    return idempotencyKeyRef.current;
  }, []);

  const triggerOpen = useCallback(
    async (mode: 'demo' | 'prod') => {
      if (phase !== 'idle' && phase !== 'settled') return;
      if (!activeBox) return;

      const idempotencyKey = rotateKey();
      const minDuration = MIN_CYCLE_DURATION_MS[speed];

      // Deduct credits optimistically (skip in demo mode)
      if (mode === 'prod') {
        actions.deductCredits(activeBox.creditCost * openCount);
      }

      actions.startOpen();
      telemetry.track('box.open', { boxId: activeBox.id, openCount, mode, speed });

      // Start cycling animation immediately
      reelRef.current?.startCycling(imagePool, speed);
      actions.setPhase('cycling');

      const startTime = Date.now();
      const timeoutHandle = setTimeout(() => {
        // API exceeded 5s — abort and surface error
        reelRef.current?.stopCycling();
        reelRef.current?.snapAll(imagePool[0] ?? '');
        if (mode === 'prod') {
          actions.refundCredits(activeBox.creditCost * openCount);
        }
        const rngError = { code: 'TIMEOUT' as const, message: 'Request timed out after 5s' };
        useGameStore.setState({ rngError, phase: 'idle' });
        telemetry.track('error.rng', { code: 'TIMEOUT' });
      }, API_TIMEOUT_MS);

      let outcomeResult;
      try {
        outcomeResult = await rngProvider.getOutcome({
          boxId: activeBox.id,
          openCount,
          mode,
          idempotencyKey,
        });
      } catch (err) {
        clearTimeout(timeoutHandle);
        reelRef.current?.stopCycling();
        reelRef.current?.snapAll(imagePool[0] ?? '');
        if (mode === 'prod') {
          actions.refundCredits(activeBox.creditCost * openCount);
        }
        const rngError = err as import('@/rng/types').RngError;
        useGameStore.setState({ rngError, phase: 'idle' });
        telemetry.track('error.rng', { code: rngError.code });
        return;
      }

      clearTimeout(timeoutHandle);
      actions.onOutcomeReceived(outcomeResult.outcomes);

      // Wait for minimum cycle duration
      const elapsed = Date.now() - startTime;
      const remaining = minDuration - elapsed;
      if (remaining > 0) {
        await new Promise((res) => setTimeout(res, remaining));
      }

      // Decelerate then lock
      actions.setPhase('decelerating');
      reelRef.current?.stopCycling();

      actions.setPhase('locking');
      await reelRef.current?.lockInSequential(outcomeResult.outcomes, imagePool, speed);

      actions.onAnimationComplete(outcomeResult.outcomes);
      telemetry.track('outcome.revealed', {
        outcomes: outcomeResult.outcomes.map((o) => ({ itemId: o.itemId, rarity: o.rarity })),
      });
    },
    [phase, activeBox, openCount, speed, imagePool, reelRef, actions, rotateKey, rngProvider]
  );

  const settle = useCallback(() => {
    actions.resetToIdle();
  }, [actions]);

  return { triggerOpen, settle };
}

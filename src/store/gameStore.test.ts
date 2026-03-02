import { describe, it, expect, beforeEach } from 'vitest';
import { useGameStore } from './gameStore';

// Reset store between tests
beforeEach(() => {
  useGameStore.setState({
    phase: 'idle',
    pendingOutcomes: null,
    isAwaitingOutcome: false,
    rngError: null,
    playerCredits: 10_000,
    openHistory: [],
  });
});

describe('gameStore', () => {
  it('starts in idle phase', () => {
    expect(useGameStore.getState().phase).toBe('idle');
  });

  it('startOpen transitions to starting', () => {
    useGameStore.getState().actions.startOpen();
    expect(useGameStore.getState().phase).toBe('starting');
    expect(useGameStore.getState().isAwaitingOutcome).toBe(true);
  });

  it('deductCredits reduces balance', () => {
    useGameStore.getState().actions.deductCredits(1000);
    expect(useGameStore.getState().playerCredits).toBe(9_000);
  });

  it('refundCredits restores balance', () => {
    useGameStore.getState().actions.deductCredits(1000);
    useGameStore.getState().actions.refundCredits(1000);
    expect(useGameStore.getState().playerCredits).toBe(10_000);
  });

  it('setSpeed updates speed', () => {
    useGameStore.getState().actions.setSpeed('fast');
    expect(useGameStore.getState().speed).toBe('fast');
  });

  it('setOpenCount updates count', () => {
    useGameStore.getState().actions.setOpenCount(3);
    expect(useGameStore.getState().openCount).toBe(3);
  });

  it('onOutcomeReceived stores outcomes', () => {
    const outcomes = [
      { itemId: 'p01', rarity: 'common' as const, creditValue: 50, displayName: 'Test', imageUrl: '/test.png' },
    ];
    useGameStore.getState().actions.onOutcomeReceived(outcomes);
    expect(useGameStore.getState().pendingOutcomes).toEqual(outcomes);
    expect(useGameStore.getState().isAwaitingOutcome).toBe(false);
  });

  it('resetToIdle clears state', () => {
    useGameStore.getState().actions.startOpen();
    useGameStore.getState().actions.resetToIdle();
    expect(useGameStore.getState().phase).toBe('idle');
    expect(useGameStore.getState().isAwaitingOutcome).toBe(false);
  });

  it('dismissError clears rngError', () => {
    useGameStore.setState({ rngError: { code: 'TIMEOUT', message: 'timed out' } });
    useGameStore.getState().actions.dismissError();
    expect(useGameStore.getState().rngError).toBeNull();
  });
});

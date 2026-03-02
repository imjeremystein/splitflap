import { create } from 'zustand';
import { subscribeWithSelector, persist } from 'zustand/middleware';
import type { Box, PrizePool, AnimationSpeed, OpenCount, OpenRecord } from '@/types/domain';
import type { OutcomeItem, RngError } from '@/rng/types';

export type GamePhase =
  | 'idle'
  | 'starting'
  | 'cycling'
  | 'decelerating'
  | 'locking'
  | 'revealed'
  | 'settled';

interface GameState {
  // Config
  activeBox: Box | null;
  prizePool: PrizePool | null;
  openCount: OpenCount;
  speed: AnimationSpeed;
  playerCredits: number;

  // Phase machine
  phase: GamePhase;
  pendingOutcomes: OutcomeItem[] | null;
  isAwaitingOutcome: boolean;
  rngError: RngError | null;

  // History
  openHistory: OpenRecord[];

  // Actions
  actions: {
    setActiveBox(box: Box): void;
    setPrizePool(pool: PrizePool): void;
    setOpenCount(count: OpenCount): void;
    setSpeed(speed: AnimationSpeed): void;
    setCredits(credits: number): void;
    deductCredits(amount: number): void;
    refundCredits(amount: number): void;
    setPhase(phase: GamePhase): void;
    startOpen(): void;
    onOutcomeReceived(outcomes: OutcomeItem[]): void;
    onAnimationComplete(outcomes: OutcomeItem[]): void;
    dismissError(): void;
    resetToIdle(): void;
  };
}

export const useGameStore = create<GameState>()(
  subscribeWithSelector(
    persist(
      (set, get) => ({
        activeBox: null,
        prizePool: null,
        openCount: 1,
        speed: 'normal',
        playerCredits: 10_000,

        phase: 'idle',
        pendingOutcomes: null,
        isAwaitingOutcome: false,
        rngError: null,

        openHistory: [],

        actions: {
          setActiveBox: (box) => set({ activeBox: box }),
          setPrizePool: (pool) => set({ prizePool: pool }),
          setOpenCount: (count) => set({ openCount: count }),
          setSpeed: (speed) => set({ speed }),
          setCredits: (credits) => set({ playerCredits: credits }),
          deductCredits: (amount) => set((s) => ({ playerCredits: s.playerCredits - amount })),
          refundCredits: (amount) => set((s) => ({ playerCredits: s.playerCredits + amount })),

          setPhase: (phase) => set({ phase }),

          startOpen: () => {
            set({
              phase: 'starting',
              pendingOutcomes: null,
              isAwaitingOutcome: true,
              rngError: null,
            });
          },

          onOutcomeReceived: (outcomes) => {
            set({ pendingOutcomes: outcomes, isAwaitingOutcome: false });
          },

          onAnimationComplete: (outcomes) => {
            const { activeBox, openCount } = get();
            if (!activeBox) return;

            const prize = outcomes[0];
            if (!prize) return;

            const record: OpenRecord = {
              id: crypto.randomUUID(),
              timestamp: Date.now(),
              boxId: activeBox.id,
              outcomes: outcomes.map((o) => ({
                id: o.itemId,
                name: o.displayName,
                imageUrl: o.imageUrl,
                rarity: o.rarity,
                creditValue: o.creditValue,
                weight: 0,
              })),
              totalValue: outcomes.reduce((s, o) => s + o.creditValue, 0),
              mode: 'prod',
            };

            set((s) => ({
              phase: 'revealed',
              openHistory: [record, ...s.openHistory].slice(0, 50),
            }));

            void openCount;
          },

          dismissError: () => set({ rngError: null }),

          resetToIdle: () =>
            set({
              phase: 'idle',
              pendingOutcomes: null,
              isAwaitingOutcome: false,
              rngError: null,
            }),
        },
      }),
      {
        name: 'splitflap-game',
        partialize: (state) => ({
          openHistory: state.openHistory,
          playerCredits: state.playerCredits,
          speed: state.speed,
          openCount: state.openCount,
        }),
      }
    )
  )
);

// Selectors
export const selectPhase = (s: GameState) => s.phase;
export const selectSpeed = (s: GameState) => s.speed;
export const selectPendingOutcomes = (s: GameState) => s.pendingOutcomes;
export const selectIsAwaitingOutcome = (s: GameState) => s.isAwaitingOutcome;
export const selectRngError = (s: GameState) => s.rngError;
export const selectPlayerCredits = (s: GameState) => s.playerCredits;
export const selectOpenHistory = (s: GameState) => s.openHistory;
export const selectOpenCount = (s: GameState) => s.openCount;
export const selectActiveBox = (s: GameState) => s.activeBox;

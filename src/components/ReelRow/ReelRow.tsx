import { forwardRef, useImperativeHandle, useRef } from 'react';
import { SplitFlapTile, type SplitFlapTileHandle } from '@/components/SplitFlapTile/SplitFlapTile';
import type { AnimationSpeed, Rarity } from '@/types/domain';
import type { OutcomeItem } from '@/rng/types';
import { LOCK_STAGGER_MS } from '@/animation/decelCurves';

const TILE_COUNT = 7;
const CENTER_INDEX = 3;

export interface ReelRowHandle {
  startCycling(imageUrls: string[], speed: AnimationSpeed): void;
  stopCycling(): void;
  /**
   * Sequentially locks tiles left-to-right.
   * outcomes[0] goes to the CENTER tile; remaining outcomes fill others.
   * Returns a promise that resolves when the last tile locks.
   */
  lockInSequential(outcomes: OutcomeItem[], imagePool: string[], speed: AnimationSpeed): Promise<void>;
  snapAll(url: string): void;
}

interface Props {
  className?: string;
}

export const ReelRow = forwardRef<ReelRowHandle, Props>(
  function ReelRow({ className = '' }, ref) {
    const tileRefs = useRef<(SplitFlapTileHandle | null)[]>(
      Array.from({ length: TILE_COUNT }, () => null)
    );

    useImperativeHandle(ref, () => ({
      startCycling(imageUrls, speed) {
        tileRefs.current.forEach((t) => t?.startCycling(imageUrls, speed));
      },

      stopCycling() {
        tileRefs.current.forEach((t) => t?.stopCycling());
      },

      async lockInSequential(outcomes, imagePool, speed) {
        const stagger = LOCK_STAGGER_MS[speed];

        // Assign outcomes: center tile gets outcomes[0], others get decorative fills.
        const tileTargets: OutcomeItem[] = Array.from({ length: TILE_COUNT }, (_, i) => {
          if (i === CENTER_INDEX) return outcomes[0]!;
          // For non-center tiles, use subsequent outcomes or random from pool
          const outcomeIdx = i < CENTER_INDEX ? i : i - 1;
          return outcomes[outcomeIdx + 1] ?? outcomes[0]!;
        });

        const lockPromises = tileRefs.current.map((tile, i) => {
          if (!tile) return Promise.resolve();
          const outcome = tileTargets[i]!;
          return new Promise<void>((resolve) => {
            setTimeout(() => {
              void tile
                .lockIn(outcome.imageUrl, outcome.rarity as Rarity, imagePool, speed)
                .then(resolve);
            }, i * stagger);
          });
        });

        await Promise.all(lockPromises);
      },

      snapAll(url) {
        tileRefs.current.forEach((t) => t?.snap(url));
      },
    }));

    return (
      <div
        className={`flex gap-2 items-stretch ${className}`}
        aria-label="Split-flap display"
        role="region"
      >
        {Array.from({ length: TILE_COUNT }, (_, i) => (
          <SplitFlapTile
            key={i}
            ref={(el) => { tileRefs.current[i] = el; }}
            className="flex-1"
          />
        ))}
      </div>
    );
  }
);

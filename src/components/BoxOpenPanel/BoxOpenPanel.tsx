import { useRef, useEffect } from 'react';
import { useGameStore } from '@/store/gameStore';
import type { RngProvider } from '@/rng/types';
import type { Box, PrizePool } from '@/types/domain';
import { ReelRow, type ReelRowHandle } from '@/components/ReelRow/ReelRow';
import { OpenButton } from '@/components/OpenButton/OpenButton';
import { DemoButton } from '@/components/DemoButton/DemoButton';
import { SpeedToggle } from '@/components/SpeedToggle/SpeedToggle';
import { OpenCountSelector } from '@/components/OpenCountSelector/OpenCountSelector';
import { ResultsOverlay } from '@/components/ResultsOverlay/ResultsOverlay';
import { OpenHistory } from '@/components/OpenHistory/OpenHistory';
import { Panel } from '@/components/ui/Panel';
import { useGameMachine } from '@/hooks/useGameMachine';
import { useImagePreloader } from '@/hooks/useImagePreloader';
import { formatCredits } from '@/lib/formatCredits';

interface Props {
  rngProvider: RngProvider;
  box: Box;
  prizePool: PrizePool;
}

export function BoxOpenPanel({ rngProvider, box, prizePool }: Props) {
  const actions = useGameStore((s) => s.actions);
  const playerCredits = useGameStore((s) => s.playerCredits);
  const rngError = useGameStore((s) => s.rngError);
  const phase = useGameStore((s) => s.phase);

  const reelRef = useRef<ReelRowHandle>(null);
  const { isReady } = useImagePreloader(prizePool);

  const imagePool = prizePool.prizes.map((p) => p.thumbnailUrl ?? p.imageUrl);

  useEffect(() => {
    actions.setActiveBox(box);
    actions.setPrizePool(prizePool);
  }, [box, prizePool, actions]);

  const { triggerOpen, settle } = useGameMachine({
    rngProvider,
    reelRef,
    imagePool,
  });

  return (
    <div className="flex flex-col gap-6 w-full max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">{box.name}</h1>
          <p className="text-zinc-400 text-sm">{formatCredits(box.creditCost)} credits per open</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-zinc-500 uppercase tracking-wide">Balance</p>
          <p className="text-xl font-bold text-orange-400">{formatCredits(playerCredits)} cr</p>
        </div>
      </div>

      {/* Reel */}
      <Panel className="relative p-4">
        {!isReady && (
          <div className="absolute inset-0 flex items-center justify-center bg-zinc-900/80 rounded-xl z-20">
            <span className="text-zinc-400 text-sm animate-pulse">Loading images…</span>
          </div>
        )}
        <ReelRow ref={reelRef} />

        {/* Results overlay — positioned over the reel */}
        <ResultsOverlay onClose={settle} />
      </Panel>

      {/* Error banner */}
      {rngError && (
        <div
          role="alert"
          className="flex items-center justify-between bg-red-900/50 border border-red-700 rounded-lg px-4 py-3 text-sm"
        >
          <div>
            <span className="font-semibold text-red-300">Error: </span>
            <span className="text-red-200">{rngError.message}</span>
            {'retryAfterMs' in rngError && (
              <span className="text-red-400 ml-2">
                (retry in {Math.ceil(rngError.retryAfterMs / 1000)}s)
              </span>
            )}
          </div>
          <button
            onClick={actions.dismissError}
            className="text-red-400 hover:text-red-200 ml-4 text-lg leading-none"
            aria-label="Dismiss error"
          >
            ×
          </button>
        </div>
      )}

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <SpeedToggle />
          <OpenCountSelector />
        </div>
        <div className="flex items-center gap-3">
          <DemoButton onDemo={() => void triggerOpen('demo')} />
          <OpenButton onOpen={() => void triggerOpen('prod')} />
        </div>
      </div>

      {/* History */}
      <OpenHistory />

      {/* Phase debug (dev only) */}
      {import.meta.env.DEV && (
        <p className="text-xs text-zinc-600 text-center">phase: {phase}</p>
      )}
    </div>
  );
}

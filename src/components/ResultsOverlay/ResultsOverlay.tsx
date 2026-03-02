import { useGameStore } from '@/store/gameStore';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatCredits } from '@/lib/formatCredits';

interface Props {
  onClose: () => void;
}

export function ResultsOverlay({ onClose }: Props) {
  const phase = useGameStore((s) => s.phase);
  const openHistory = useGameStore((s) => s.openHistory);
  const latestRecord = openHistory[0];

  if (phase !== 'revealed' || !latestRecord) return null;

  const primaryOutcome = latestRecord.outcomes[0];

  return (
    <div
      className="absolute inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm rounded-xl animate-in fade-in duration-300"
      role="dialog"
      aria-modal="true"
      aria-label="Reveal result"
    >
      <div className="bg-zinc-900 border border-zinc-700 rounded-2xl p-8 max-w-sm w-full mx-4 text-center shadow-2xl">
        {primaryOutcome && (
          <>
            <div className="mb-4">
              <Badge rarity={primaryOutcome.rarity} className="mb-3" />
              <h2 className="text-2xl font-bold text-white">{primaryOutcome.name}</h2>
              <p className="text-orange-400 text-lg font-semibold mt-1">
                {formatCredits(primaryOutcome.creditValue)} credits
              </p>
            </div>

            {latestRecord.outcomes.length > 1 && (
              <div className="mb-6 space-y-1">
                {latestRecord.outcomes.slice(1).map((o, i) => (
                  <div key={i} className="flex items-center justify-between text-sm text-zinc-400">
                    <span>{o.name}</span>
                    <span>{formatCredits(o.creditValue)} cr</span>
                  </div>
                ))}
                <div className="border-t border-zinc-700 pt-1 flex justify-between font-semibold text-white">
                  <span>Total</span>
                  <span>{formatCredits(latestRecord.totalValue)} cr</span>
                </div>
              </div>
            )}
          </>
        )}

        <Button variant="primary" size="lg" onClick={onClose} className="w-full">
          Collect
        </Button>
      </div>
    </div>
  );
}

import { Button } from '@/components/ui/Button';
import { useGameStore } from '@/store/gameStore';
import { formatCredits } from '@/lib/formatCredits';

interface Props {
  onOpen: () => void;
}

export function OpenButton({ onOpen }: Props) {
  const phase = useGameStore((s) => s.phase);
  const openCount = useGameStore((s) => s.openCount);
  const activeBox = useGameStore((s) => s.activeBox);
  const playerCredits = useGameStore((s) => s.playerCredits);

  const cost = (activeBox?.creditCost ?? 0) * openCount;
  const canAfford = playerCredits >= cost;
  const isIdle = phase === 'idle' || phase === 'settled';
  const isAnimating = !isIdle;

  const label = isAnimating
    ? 'Opening…'
    : `Open × ${openCount} — ${formatCredits(cost)} credits`;

  return (
    <Button
      variant="primary"
      size="lg"
      onClick={onOpen}
      disabled={!isIdle || !canAfford}
      aria-busy={isAnimating}
      className="min-w-48"
    >
      {label}
    </Button>
  );
}

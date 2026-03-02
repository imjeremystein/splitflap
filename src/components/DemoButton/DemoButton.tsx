import { Button } from '@/components/ui/Button';
import { useGameStore } from '@/store/gameStore';

interface Props {
  onDemo: () => void;
}

export function DemoButton({ onDemo }: Props) {
  const phase = useGameStore((s) => s.phase);
  const isIdle = phase === 'idle' || phase === 'settled';

  return (
    <Button
      variant="ghost"
      size="md"
      onClick={onDemo}
      disabled={!isIdle}
      aria-label="Demo open — no credits deducted"
    >
      Demo
    </Button>
  );
}

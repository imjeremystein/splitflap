import { useGameStore } from '@/store/gameStore';
import type { AnimationSpeed } from '@/types/domain';

export function SpeedToggle() {
  const speed = useGameStore((s) => s.speed);
  const setSpeed = useGameStore((s) => s.actions.setSpeed);
  const phase = useGameStore((s) => s.phase);
  const disabled = phase !== 'idle' && phase !== 'settled';

  const options: AnimationSpeed[] = ['normal', 'fast'];

  return (
    <div className="flex items-center gap-1 bg-zinc-800 rounded-lg p-1">
      {options.map((opt) => (
        <button
          key={opt}
          onClick={() => setSpeed(opt)}
          disabled={disabled}
          className={`
            px-3 py-1.5 rounded-md text-sm font-medium transition-colors capitalize
            ${speed === opt
              ? 'bg-orange-500 text-white'
              : 'text-zinc-400 hover:text-zinc-200 disabled:opacity-40'}
          `}
          aria-pressed={speed === opt}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}

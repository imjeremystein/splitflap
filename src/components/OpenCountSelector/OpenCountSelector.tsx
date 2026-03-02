import { useGameStore } from '@/store/gameStore';
import type { OpenCount } from '@/types/domain';

const OPTIONS: OpenCount[] = [1, 2, 3, 4];

export function OpenCountSelector() {
  const openCount = useGameStore((s) => s.openCount);
  const setOpenCount = useGameStore((s) => s.actions.setOpenCount);
  const phase = useGameStore((s) => s.phase);
  const disabled = phase !== 'idle' && phase !== 'settled';

  return (
    <div className="flex items-center gap-1 bg-zinc-800 rounded-lg p-1">
      {OPTIONS.map((n) => (
        <button
          key={n}
          onClick={() => setOpenCount(n)}
          disabled={disabled}
          className={`
            w-9 h-9 rounded-md text-sm font-semibold transition-colors
            ${openCount === n
              ? 'bg-orange-500 text-white'
              : 'text-zinc-400 hover:text-zinc-200 disabled:opacity-40'}
          `}
          aria-pressed={openCount === n}
          aria-label={`Open ${n}`}
        >
          {n}
        </button>
      ))}
    </div>
  );
}

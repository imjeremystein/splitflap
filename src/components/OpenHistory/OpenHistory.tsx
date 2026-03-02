import { useGameStore } from '@/store/gameStore';
import { Badge } from '@/components/ui/Badge';
import { formatCredits } from '@/lib/formatCredits';

export function OpenHistory() {
  const history = useGameStore((s) => s.openHistory);

  if (history.length === 0) return null;

  return (
    <section aria-label="Open history" className="mt-4">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">
        Recent Opens
      </h3>
      <ul className="space-y-1 max-h-48 overflow-y-auto pr-1">
        {history.map((record) => {
          const primary = record.outcomes[0];
          if (!primary) return null;
          return (
            <li
              key={record.id}
              className="flex items-center justify-between gap-3 text-sm bg-zinc-800/50 rounded-lg px-3 py-2"
            >
              <span className="text-zinc-300 truncate flex-1">{primary.name}</span>
              <Badge rarity={primary.rarity} />
              <span className="text-orange-400 font-medium tabular-nums shrink-0">
                {formatCredits(record.totalValue)} cr
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

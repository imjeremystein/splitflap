import { BoxOpenPanel } from '@/components/BoxOpenPanel/BoxOpenPanel';
import { createRngProvider } from '@/rng/index';
import { mockBox } from '@/fixtures/mockBox';
import { mockPrizePool } from '@/fixtures/mockPrizePool';

const rngProvider = createRngProvider();

function App() {
  return (
    <main className="flex-1 flex items-start justify-center px-4 py-8">
      <BoxOpenPanel
        rngProvider={rngProvider}
        box={mockBox}
        prizePool={mockPrizePool}
      />
    </main>
  );
}

export default App;

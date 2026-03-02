import type { RngProvider, OpenRequest, OutcomeResult, OutcomeItem } from './types';
import type { PrizePool } from '@/types/domain';
import { createSeededRng, weightedSample } from './rngUtils';
import { mockPrizePool } from '@/fixtures/mockPrizePool';

export class MockRngProvider implements RngProvider {
  readonly name = 'mock';
  private pool: PrizePool;

  constructor(pool: PrizePool = mockPrizePool) {
    this.pool = pool;
  }

  async getOutcome(request: OpenRequest): Promise<OutcomeResult> {
    // Simulate network latency
    await new Promise((res) => setTimeout(res, 200 + Math.random() * 300));

    const seedStr = request.clientSeed ?? request.idempotencyKey;
    const seedNum = Array.from(seedStr).reduce((h, c) => (Math.imul(31, h) + c.charCodeAt(0)) | 0, 0);
    const rng = createSeededRng(Math.abs(seedNum));

    const outcomes: OutcomeItem[] = Array.from({ length: request.openCount }, () => {
      const prize = weightedSample(this.pool, rng);
      return {
        itemId: prize.id,
        rarity: prize.rarity,
        creditValue: prize.creditValue,
        displayName: prize.name,
        imageUrl: prize.imageUrl,
      };
    });

    return {
      requestId: `mock-${Date.now()}-${Math.floor(rng() * 1e6)}`,
      outcomes,
      serverTime: new Date().toISOString(),
      providerVersion: '1.0.0-mock',
    };
  }

  async healthCheck(): Promise<boolean> {
    return true;
  }
}

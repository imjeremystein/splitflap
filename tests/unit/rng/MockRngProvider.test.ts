import { describe, it, expect } from 'vitest';
import { MockRngProvider } from '@/rng/MockRngProvider';
import { mockPrizePool } from '@/fixtures/mockPrizePool';

const provider = new MockRngProvider(mockPrizePool);

describe('MockRngProvider', () => {
  it('satisfies RngProvider interface', () => {
    expect(typeof provider.getOutcome).toBe('function');
    expect(typeof provider.name).toBe('string');
  });

  it('returns the requested number of outcomes', async () => {
    const result = await provider.getOutcome({
      boxId: 'box-01',
      openCount: 3,
      mode: 'demo',
      idempotencyKey: 'test-key-1',
    });
    expect(result.outcomes).toHaveLength(3);
  });

  it('returns outcomes with required fields', async () => {
    const result = await provider.getOutcome({
      boxId: 'box-01',
      openCount: 1,
      mode: 'demo',
      idempotencyKey: 'test-key-2',
    });
    const [outcome] = result.outcomes;
    expect(outcome).toMatchObject({
      itemId: expect.any(String),
      rarity: expect.stringMatching(/^(common|uncommon|rare|epic|legendary)$/),
      creditValue: expect.any(Number),
      displayName: expect.any(String),
      imageUrl: expect.any(String),
    });
  });

  it('is deterministic for the same idempotency key', async () => {
    const key = 'deterministic-key';
    const r1 = await provider.getOutcome({ boxId: 'b', openCount: 1, mode: 'demo', idempotencyKey: key });
    const r2 = await provider.getOutcome({ boxId: 'b', openCount: 1, mode: 'demo', idempotencyKey: key });
    expect(r1.outcomes[0]?.itemId).toBe(r2.outcomes[0]?.itemId);
  });

  it('healthCheck returns true', async () => {
    expect(await provider.healthCheck?.()).toBe(true);
  });
});

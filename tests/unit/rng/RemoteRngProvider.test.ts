import { describe, it, expect, beforeAll, afterEach, afterAll } from 'vitest';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { RemoteRngProvider } from '@/rng/RemoteRngProvider';
import type { OutcomeResult } from '@/rng/types';

const BASE_URL = 'http://localhost:3000';

const mockResult: OutcomeResult = {
  requestId: 'req-test-1',
  outcomes: [
    {
      itemId: 'p01',
      rarity: 'common',
      creditValue: 50,
      displayName: 'Rusty Spatula',
      imageUrl: '/prizes/spatula.png',
    },
  ],
  serverTime: new Date().toISOString(),
  providerVersion: '1.0.0',
};

const server = setupServer(
  http.post(`${BASE_URL}/v1/outcomes`, () => HttpResponse.json(mockResult)),
  http.get(`${BASE_URL}/health`, () => HttpResponse.json({ status: 'ok' }))
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const provider = new RemoteRngProvider(BASE_URL, 5000);

describe('RemoteRngProvider', () => {
  it('returns outcomes from server', async () => {
    const result = await provider.getOutcome({
      boxId: 'box-01',
      openCount: 1,
      mode: 'prod',
      idempotencyKey: 'key-1',
    });
    expect(result.outcomes).toHaveLength(1);
    expect(result.requestId).toBe('req-test-1');
  });

  it('throws INSUFFICIENT_CREDITS on 402', async () => {
    server.use(
      http.post(`${BASE_URL}/v1/outcomes`, () =>
        HttpResponse.json({ currentBalance: 0 }, { status: 402 })
      )
    );
    await expect(
      provider.getOutcome({ boxId: 'b', openCount: 1, mode: 'prod', idempotencyKey: 'k' })
    ).rejects.toMatchObject({ code: 'INSUFFICIENT_CREDITS' });
  });

  it('throws RATE_LIMITED on 429', async () => {
    server.use(
      http.post(`${BASE_URL}/v1/outcomes`, () =>
        HttpResponse.json({ retryAfterMs: 5000 }, { status: 429 })
      )
    );
    await expect(
      provider.getOutcome({ boxId: 'b', openCount: 1, mode: 'prod', idempotencyKey: 'k' })
    ).rejects.toMatchObject({ code: 'RATE_LIMITED' });
  });

  it('throws SERVER_ERROR on 500', async () => {
    server.use(
      http.post(`${BASE_URL}/v1/outcomes`, () =>
        HttpResponse.json({ message: 'internal error' }, { status: 500 })
      )
    );
    await expect(
      provider.getOutcome({ boxId: 'b', openCount: 1, mode: 'prod', idempotencyKey: 'k' })
    ).rejects.toMatchObject({ code: 'SERVER_ERROR' });
  });

  it('throws NETWORK_ERROR on fetch failure', async () => {
    server.use(
      http.post(`${BASE_URL}/v1/outcomes`, () => HttpResponse.error())
    );
    await expect(
      provider.getOutcome({ boxId: 'b', openCount: 1, mode: 'prod', idempotencyKey: 'k' })
    ).rejects.toMatchObject({ code: 'NETWORK_ERROR' });
  });

  it('healthCheck returns true when server is healthy', async () => {
    expect(await provider.healthCheck()).toBe(true);
  });

  it('healthCheck returns false when server is down', async () => {
    server.use(http.get(`${BASE_URL}/health`, () => HttpResponse.error()));
    expect(await provider.healthCheck()).toBe(false);
  });
});

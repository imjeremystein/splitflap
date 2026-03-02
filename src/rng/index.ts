import type { RngProvider } from './types';
import { MockRngProvider } from './MockRngProvider';
import { RemoteRngProvider } from './RemoteRngProvider';

export function createRngProvider(): RngProvider {
  const providerName = import.meta.env.VITE_RNG_PROVIDER ?? 'mock';
  if (providerName === 'remote') {
    const baseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000';
    const timeout = Number(import.meta.env.VITE_API_TIMEOUT_MS ?? 5000);
    return new RemoteRngProvider(baseUrl, timeout);
  }
  return new MockRngProvider();
}

export type { RngProvider, OpenRequest, OutcomeResult, OutcomeItem, RngError } from './types';
export { MockRngProvider } from './MockRngProvider';
export { RemoteRngProvider } from './RemoteRngProvider';

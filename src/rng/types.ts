import type { Rarity } from '@/types/domain';

export interface OpenRequest {
  boxId: string;
  openCount: number;
  mode: 'demo' | 'prod';
  clientSeed?: string;
  idempotencyKey: string;
}

export interface OutcomeItem {
  itemId: string;
  rarity: Rarity;
  creditValue: number;
  displayName: string;
  imageUrl: string;
  signature?: string;
}

export interface OutcomeResult {
  requestId: string;
  outcomes: OutcomeItem[];
  serverTime?: string;
  providerVersion: string;
}

export interface RngProvider {
  readonly name: string;
  getOutcome(request: OpenRequest): Promise<OutcomeResult>;
  healthCheck?(): Promise<boolean>;
}

export type RngError =
  | { code: 'TIMEOUT'; message: string }
  | { code: 'NETWORK_ERROR'; message: string }
  | { code: 'INSUFFICIENT_CREDITS'; message: string; currentBalance: number }
  | { code: 'RATE_LIMITED'; message: string; retryAfterMs: number }
  | { code: 'SERVER_ERROR'; message: string; requestId?: string };

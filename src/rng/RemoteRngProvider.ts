import type { RngProvider, OpenRequest, OutcomeResult, RngError } from './types';

function toRngError(status: number, body: unknown, requestId?: string): RngError {
  if (status === 402) {
    const b = body as { currentBalance?: number };
    return { code: 'INSUFFICIENT_CREDITS', message: 'Insufficient credits', currentBalance: b.currentBalance ?? 0 };
  }
  if (status === 429) {
    const b = body as { retryAfterMs?: number };
    return { code: 'RATE_LIMITED', message: 'Rate limited', retryAfterMs: b.retryAfterMs ?? 5000 };
  }
  return { code: 'SERVER_ERROR', message: `Server error ${status}`, requestId };
}

export class RemoteRngProvider implements RngProvider {
  readonly name = 'remote';
  private baseUrl: string;
  private timeoutMs: number;

  constructor(baseUrl: string, timeoutMs = 5000) {
    this.baseUrl = baseUrl;
    this.timeoutMs = timeoutMs;
  }

  async getOutcome(request: OpenRequest): Promise<OutcomeResult> {
    const controller = AbortSignal.timeout(this.timeoutMs);

    let response: Response;
    try {
      response = await fetch(`${this.baseUrl}/v1/outcomes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': request.idempotencyKey,
        },
        body: JSON.stringify(request),
        signal: controller,
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'TimeoutError') {
        const rngErr: RngError = { code: 'TIMEOUT', message: 'Request timed out' };
        throw rngErr;
      }
      const rngErr: RngError = { code: 'NETWORK_ERROR', message: err instanceof Error ? err.message : 'Network error' };
      throw rngErr;
    }

    const body = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw toRngError(response.status, body, (body as { requestId?: string }).requestId);
    }

    return body as OutcomeResult;
  }

  async healthCheck(): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/health`, {
        signal: AbortSignal.timeout(3000),
      });
      return res.ok;
    } catch {
      return false;
    }
  }
}

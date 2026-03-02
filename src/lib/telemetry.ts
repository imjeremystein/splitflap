export interface TelemetryProvider {
  track(event: string, properties?: Record<string, unknown>): void;
}

class ConsoleTelemetry implements TelemetryProvider {
  track(event: string, properties?: Record<string, unknown>): void {
    console.info(`[telemetry] ${event}`, properties ?? {});
  }
}

export const telemetry: TelemetryProvider = new ConsoleTelemetry();

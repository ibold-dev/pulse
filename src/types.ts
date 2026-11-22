export type Level = "error" | "warn" | "info";

export interface LogEvent {
  ts: number;
  level: Level;
  service: string;
  message: string;
  traceId: string;
}

export interface Window {
  start: number;
  end: number;
}

export interface Bucket {
  start: number;
  end: number;
  count: number;
  errors: number;
}

export type LogLevel = 'info' | 'warn' | 'error';

export interface LogContext {
  trace_id?: string | undefined;
  user_id?: string | number | undefined;
  [key: string]: unknown;
}

export function logEvent(
  level: LogLevel,
  message: string,
  context: LogContext = {}
): void {
  const { trace_id, user_id, ...rest } = context;
  const payload = {
    timestamp: new Date().toISOString(),
    level,
    service: 'sankaratv-backend',
    trace_id: trace_id ?? null,
    user_id: user_id ?? null,
    message,
    context: rest
  };

  const line = JSON.stringify(payload);
  if (level === 'error') {
    console.error(line);
  } else if (level === 'warn') {
    console.warn(line);
  } else {
    console.log(line);
  }
}

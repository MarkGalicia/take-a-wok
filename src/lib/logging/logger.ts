export type LogLevel = "debug" | "info" | "warn" | "error";

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: Record<string, unknown>;
}

export type LogSink = (entry: LogEntry) => void;

const SENSITIVE_KEY_PATTERN =
  /(password|secret|token|cookie|authorization|apikey|api_key|service_role|jwt|session)/i;

function sanitizeValue(value: unknown, depth = 0): unknown {
  if (depth > 4) {
    return "[Truncated]";
  }

  if (value instanceof Error) {
    return {
      name: value.name,
      message: value.message,
      ...(process.env.NODE_ENV !== "production" && value.stack ? { stack: value.stack } : {}),
    };
  }

  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item, depth + 1));
  }

  if (value && typeof value === "object") {
    const clean: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      clean[key] = SENSITIVE_KEY_PATTERN.test(key) ? "[REDACTED]" : sanitizeValue(val, depth + 1);
    }
    return clean;
  }

  return value;
}

/**
 * Default log sink.
 * Extension point: swap or wrap this sink when connecting an external
 * observability provider (e.g., OpenTelemetry, Sentry, Datadog, Axiom).
 */
const defaultSink: LogSink = (entry) => {
  const isProd = process.env.NODE_ENV === "production";
  const output = isProd
    ? JSON.stringify(entry)
    : `[${entry.timestamp}] ${entry.level.toUpperCase()} ${entry.message}${
        entry.context ? ` ${JSON.stringify(entry.context)}` : ""
      }`;

  switch (entry.level) {
    case "error":
      console.error(output);
      break;
    case "warn":
      console.warn(output);
      break;
    case "debug":
      if (!isProd) {
        console.debug(output);
      }
      break;
    default:
      console.info(output);
      break;
  }
};

function emit(level: LogLevel, message: string, context?: Record<string, unknown>) {
  const entry: LogEntry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    context: context ? (sanitizeValue(context) as Record<string, unknown>) : undefined,
  };
  defaultSink(entry);
}

export const logger = {
  debug: (message: string, context?: Record<string, unknown>) => emit("debug", message, context),
  info: (message: string, context?: Record<string, unknown>) => emit("info", message, context),
  warn: (message: string, context?: Record<string, unknown>) => emit("warn", message, context),
  error: (message: string, context?: Record<string, unknown>) => emit("error", message, context),
};

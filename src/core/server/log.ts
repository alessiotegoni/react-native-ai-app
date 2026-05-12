/**
 * Server-only logging utility.
 * Use this in API routes and middleware — not in client components.
 */

const PREFIX = "🍌 [server]";

export const log = {
  info: (...args: unknown[]) => console.log(PREFIX, ...args),
  warn: (...args: unknown[]) => console.warn(PREFIX, ...args),
  error: (...args: unknown[]) => console.error(PREFIX, ...args),
};

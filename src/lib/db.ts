import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { neonConfig } from "@neondatabase/serverless";
import ws from "ws";
import { env } from "./env";

/**
 * Neon driver transport config. Two things must be set or transactions break:
 *  - poolQueryViaFetch: single queries go over HTTP fetch (fast cold start)
 *  - webSocketConstructor: interactive transactions + upserts need a WebSocket;
 *    Node runtimes (including Vercel's) don't always expose a global WebSocket,
 *    so we provide `ws`. Without this, prisma.$transaction / upsert / createMany
 *    throw "All attempts to open a WebSocket failed" — which was silently
 *    breaking MT5 sync, signup-verify, and password reset in production.
 */
neonConfig.poolQueryViaFetch = true;
if (typeof WebSocket === "undefined") {
  // Only polyfill when the runtime has no native WebSocket.
  neonConfig.webSocketConstructor = ws;
}

declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

/**
 * Prisma client using Neon's serverless HTTP driver.
 * This swaps TCP for fetch(), cutting Vercel cold-start latency
 * from ~800ms → ~150ms because no TCP handshake is required.
 *
 * Demo-mode (no DATABASE_URL) returns a Proxy that throws cleanly on access
 * so the UI can render shell + empty state without crashing the build.
 */
function makeClient(): PrismaClient {
  if (env.demo) {
    const err = new Error("DEMO_MODE: database is not configured. Set DATABASE_URL to enable this feature.");
    return new Proxy({} as PrismaClient, {
      get() {
        return new Proxy(() => {}, {
          get() { throw err; },
          apply() { throw err; },
        });
      },
    });
  }
  const connectionString = process.env.DATABASE_URL!;
  const adapter = new PrismaNeon({ connectionString });
  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

export const prisma = global.prisma ?? makeClient();
if (process.env.NODE_ENV !== "production") global.prisma = prisma;

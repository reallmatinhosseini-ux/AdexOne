import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { env } from "./env";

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

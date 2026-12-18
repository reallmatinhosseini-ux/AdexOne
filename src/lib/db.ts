import { PrismaClient } from "@prisma/client";
import { env } from "./env";

declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

/**
 * In demo mode (no DATABASE_URL), the client is still exported so imports
 * don't blow up at build time. Any actual query will throw a clean
 * "demo mode" error that the UI catches.
 */
function makeClient(): PrismaClient {
  if (env.demo) {
    // Create a Proxy that throws on any query attempt but passes identity checks.
    const demoError = new Error(
      "DEMO_MODE: database is not configured. Set DATABASE_URL to enable this feature."
    );
    return new Proxy({} as PrismaClient, {
      get() {
        return new Proxy(() => {}, {
          get() { throw demoError; },
          apply() { throw demoError; },
        });
      },
    });
  }
  return new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

export const prisma = global.prisma ?? makeClient();
if (process.env.NODE_ENV !== "production") global.prisma = prisma;

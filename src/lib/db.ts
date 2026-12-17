import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

function buildRuntimeDatabaseUrl(): string | undefined {
  const raw = process.env.DATABASE_URL;
  if (!raw) {
    return undefined;
  }

  try {
    const url = new URL(raw);
    if (url.hostname.includes("-pooler.")) {
      if (!url.searchParams.has("pgbouncer")) {
        url.searchParams.set("pgbouncer", "true");
      }
      if (!url.searchParams.has("connect_timeout")) {
        url.searchParams.set("connect_timeout", "15");
      }
      if (!url.searchParams.has("connection_limit")) {
        url.searchParams.set("connection_limit", "5");
      }
      if (!url.searchParams.has("pool_timeout")) {
        url.searchParams.set("pool_timeout", "15");
      }
    }
    return url.toString();
  } catch {
    return raw;
  }
}

const datasourceUrl = buildRuntimeDatabaseUrl();

const basePrisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(datasourceUrl ? { datasourceUrl } : {}),
    log: ["error", "warn"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = basePrisma;
}

const READ_OPERATIONS = new Set([
  "findUnique",
  "findUniqueOrThrow",
  "findFirst",
  "findFirstOrThrow",
  "findMany",
  "count",
  "aggregate",
  "groupBy",
]);

function isClosedConnectionError(error: unknown): boolean {
  return (
    error instanceof Error &&
    /PostgreSQL connection.*kind:\s*Closed|connection.*closed/i.test(
      error.message,
    )
  );
}

export const prisma = basePrisma.$extends({
  query: {
    $allModels: {
      async $allOperations({ operation, args, query }) {
        if (!READ_OPERATIONS.has(operation)) {
          return query(args);
        }

        try {
          return await query(args);
        } catch (error) {
          if (!isClosedConnectionError(error)) {
            throw error;
          }

          await new Promise((resolve) => setTimeout(resolve, 100));
          return query(args);
        }
      },
    },
  },
});

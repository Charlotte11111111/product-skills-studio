import { PrismaClient } from "@prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient(): PrismaClient {
  const databaseUrl =
    process.env.TURSO_DATABASE_URL ?? process.env.DATABASE_URL ?? "";
  const authToken = process.env.TURSO_AUTH_TOKEN;

  // Turso / libSQL (Vercel production)
  if (
    databaseUrl.startsWith("libsql://") ||
    databaseUrl.startsWith("https://")
  ) {
    const adapter = new PrismaLibSql({
      url: databaseUrl,
      authToken: authToken ?? "",
    });

    return new PrismaClient({
      adapter,
      log:
        process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    });
  }

  // Local SQLite file (development)
  return new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

export const db = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}

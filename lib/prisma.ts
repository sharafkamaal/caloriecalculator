/* eslint-disable @typescript-eslint/no-explicit-any */
import { PrismaClient } from '@prisma/client';
import { neonConfig } from '@neondatabase/serverless';

// Use ws in Node.js environments
if (typeof globalThis.WebSocket === 'undefined') {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  neonConfig.webSocketConstructor = require('ws');
}

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

async function createPrismaClientWithNeon(): Promise<PrismaClient> {
  const url = process.env.DATABASE_URL;
  if (!url || url.includes('placeholder')) {
    return new PrismaClient();
  }
  const { Pool } = await import('@neondatabase/serverless');
  const { PrismaNeon } = await import('@prisma/adapter-neon');
  const pool = new Pool({ connectionString: url });
  const adapter = new PrismaNeon(pool as any);
  return new PrismaClient({ adapter } as any);
}

function createPrismaClientSync(): PrismaClient {
  const url = process.env.DATABASE_URL;
  if (!url || url.includes('placeholder')) {
    return new PrismaClient();
  }
  // Synchronous fallback using require for server startup
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { Pool } = require('@neondatabase/serverless');
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { PrismaNeon } = require('@prisma/adapter-neon');
    const pool = new Pool({ connectionString: url });
    const adapter = new PrismaNeon(pool);
    return new PrismaClient({ adapter } as any);
  } catch {
    return new PrismaClient();
  }
}

export const prisma: PrismaClient =
  globalForPrisma.prisma ?? createPrismaClientSync();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export { createPrismaClientWithNeon };

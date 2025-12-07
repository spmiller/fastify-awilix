import {asFunction, type AwilixContainer, Lifetime} from "awilix";
import {type Cradle} from "@fastify/awilix";

// Simple pretend database pool
export interface DbPool {
  id: string;
  query: (sql: string) => Promise<unknown>;
}

function createDbPool(): DbPool {
  const id = `pool-${Math.random().toString(36).slice(2)}`;
  return {
    id,
    async query(sql: string): Promise<unknown> {
      // Pretend query using the pool id
      return { poolId: id, sql };
    },
  };
}

export function buildContainer(container: AwilixContainer<Cradle>): AwilixContainer<Cradle> {
  container.register({
    dbPool: asFunction(createDbPool, { lifetime: Lifetime.SINGLETON }),
  });

  return container;
}

declare module '@fastify/awilix' {
  interface RequestCradle {
    dbPool: DbPool;
  }
}

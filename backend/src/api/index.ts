import { Elysia } from 'elysia';

// API route aggregator - individual route files will be added in Phase 3+
export function createApiRoutes() {
  return new Elysia({ prefix: '/api' })
    .get('/health', () => ({ status: 'ok', timestamp: new Date().toISOString() }));
}

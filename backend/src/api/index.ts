import { Elysia } from 'elysia';
import { GitService } from '../services/git.service.js';
import { DiffService } from '../services/diff.service.js';
import { repositoryRoutes } from './repository.js';
import { branchRoutes } from './branches.js';
import { diffRoutes } from './diff.js';
import { fileRoutes } from './files.js';

export function createApiRoutes(gitService: GitService, diffService: DiffService) {
  return new Elysia({ prefix: '/api' })
    .get('/health', () => ({ status: 'ok', timestamp: new Date().toISOString() }))
    .use(repositoryRoutes(gitService))
    .use(branchRoutes(gitService))
    .use(diffRoutes(diffService))
    .use(fileRoutes(diffService, gitService));
}

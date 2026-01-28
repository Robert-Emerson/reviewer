import { Elysia } from 'elysia';
import { GitService } from '../services/git.service.js';
import { DiffService } from '../services/diff.service.js';
import { CommentService } from '../services/comment.service.js';
import { repositoryRoutes } from './repository.js';
import { branchRoutes } from './branches.js';
import { diffRoutes } from './diff.js';
import { fileRoutes } from './files.js';
import { commentRoutes } from './comments.js';

export function createApiRoutes(
  gitService: GitService,
  diffService: DiffService,
  commentService: CommentService
) {
  return new Elysia({ prefix: '/api' })
    .get('/health', () => ({ status: 'ok', timestamp: new Date().toISOString() }))
    .use(repositoryRoutes(gitService))
    .use(branchRoutes(gitService))
    .use(diffRoutes(diffService))
    .use(fileRoutes(diffService, gitService))
    .use(commentRoutes(commentService));
}

import { Elysia } from 'elysia';
import { GitService } from '../services/git.service.js';
import { getState } from '../state.js';
import { getRepositoryName } from '../cli.js';

export function repositoryRoutes(gitService: GitService) {
  return new Elysia()
    .get('/repository', async () => {
      const state = getState();
      const branches = await gitService.getBranches();

      return {
        path: state.repositoryPath,
        name: getRepositoryName(state.repositoryPath),
        branches
      };
    });
}

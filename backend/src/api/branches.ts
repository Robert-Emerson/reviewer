import { Elysia, t } from 'elysia';
import { GitService } from '../services/git.service.js';

export function branchRoutes(gitService: GitService) {
  return new Elysia()
    .get('/branches/:branch/commits', async ({ params, query }) => {
      const { branch } = params;
      const limit = query.limit ? parseInt(query.limit, 10) : 100;
      const offset = query.offset ? parseInt(query.offset, 10) : 0;

      const result = await gitService.getCommits(
        decodeURIComponent(branch),
        limit,
        offset
      );

      return {
        branch: decodeURIComponent(branch),
        ...result
      };
    }, {
      params: t.Object({
        branch: t.String()
      }),
      query: t.Object({
        limit: t.Optional(t.String()),
        offset: t.Optional(t.String())
      })
    });
}

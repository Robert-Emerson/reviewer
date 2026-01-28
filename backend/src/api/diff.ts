import { Elysia, t } from 'elysia';
import { DiffService } from '../services/diff.service.js';

export function diffRoutes(diffService: DiffService) {
  return new Elysia()
    .post('/diff', async ({ body }) => {
      const { branch, commitHashes } = body;

      const result = await diffService.computeDiff(branch, commitHashes);

      return result;
    }, {
      body: t.Object({
        branch: t.String(),
        commitHashes: t.Array(t.String())
      })
    });
}

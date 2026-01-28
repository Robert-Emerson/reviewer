import { Elysia, t } from 'elysia';
import { DiffService } from '../services/diff.service.js';
import { GitService } from '../services/git.service.js';
import { getState, getFileChange } from '../state.js';
import { Errors } from '../middleware/error.js';

export function fileRoutes(diffService: DiffService, gitService: GitService) {
  return new Elysia()
    .get('/files/:fileId/diff', async ({ params }) => {
      const { fileId } = params;

      const fileDiff = await diffService.getFileDiff(fileId);

      return fileDiff;
    }, {
      params: t.Object({
        fileId: t.String()
      })
    })
    .get('/files/:fileId/blame', async ({ params, query }) => {
      const { fileId } = params;
      const side = query.side || 'modified';

      const state = getState();
      const fileChange = getFileChange(fileId);

      if (!fileChange) {
        throw Errors.fileNotFound(fileId);
      }

      const commitHash = side === 'original'
        ? state.baseCommit
        : state.targetCommit;

      if (!commitHash) {
        throw Errors.validationError('No diff computed yet');
      }

      const lines = await gitService.getBlame(fileChange.path, commitHash);

      return {
        fileId,
        side,
        lines
      };
    }, {
      params: t.Object({
        fileId: t.String()
      }),
      query: t.Object({
        side: t.Optional(t.Union([t.Literal('original'), t.Literal('modified')]))
      })
    });
}

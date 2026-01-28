import { Elysia, t } from 'elysia';
import { CommentService } from '../services/comment.service.js';
import type { CommentExport } from '../models/index.js';

export function commentRoutes(commentService: CommentService) {
  return new Elysia()
    .get('/comments', () => {
      const comments = commentService.getAll();
      return { comments };
    })
    .post('/comments', ({ body }) => {
      const comment = commentService.create({
        fileId: body.fileId,
        filePath: body.filePath,
        side: body.side,
        startLine: body.startLine,
        endLine: body.endLine,
        content: body.content
      });
      return comment;
    }, {
      body: t.Object({
        fileId: t.String(),
        filePath: t.String(),
        side: t.Union([t.Literal('original'), t.Literal('modified')]),
        startLine: t.Number(),
        endLine: t.Number(),
        content: t.String()
      })
    })
    .put('/comments/:id', ({ params, body }) => {
      const comment = commentService.update(params.id, {
        content: body.content
      });
      return comment;
    }, {
      params: t.Object({
        id: t.String()
      }),
      body: t.Object({
        content: t.String()
      })
    })
    .delete('/comments/:id', ({ params, set }) => {
      commentService.delete(params.id);
      set.status = 204;
      return null;
    }, {
      params: t.Object({
        id: t.String()
      })
    })
    .get('/comments/export', ({ set }) => {
      const exportData = commentService.export();

      set.headers['Content-Type'] = 'application/json';
      set.headers['Content-Disposition'] =
        `attachment; filename="review-comments-${new Date().toISOString().split('T')[0]}.json"`;

      return exportData;
    })
    .post('/comments/import', async ({ body, set }) => {
      // Parse the JSON data from the request body
      // In a real implementation, this would handle file upload
      const data = body as CommentExport;

      const result = commentService.import(data);
      return result;
    }, {
      body: t.Object({
        version: t.Literal('1.0'),
        exportedAt: t.String(),
        repository: t.String(),
        branch: t.String(),
        commits: t.Array(t.String()),
        comments: t.Array(t.Object({
          filePath: t.String(),
          side: t.Union([t.Literal('original'), t.Literal('modified')]),
          startLine: t.Number(),
          endLine: t.Number(),
          content: t.String(),
          createdAt: t.String(),
          modifiedAt: t.Union([t.String(), t.Null()])
        }))
      })
    });
}

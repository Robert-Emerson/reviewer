import { v4 as uuid } from 'uuid';
import type { Comment, CreateCommentInput, UpdateCommentInput } from '../models/comment.js';
import type { CommentExport, ExportedComment, ImportResult } from '../models/index.js';
import {
  addComment,
  getComment,
  updateComment as updateCommentState,
  deleteComment as deleteCommentState,
  getActiveComments,
  getAllComments,
  getState,
  getFileChange
} from '../state.js';
import { Errors } from '../middleware/error.js';

export class CommentService {
  create(input: CreateCommentInput): Comment {
    // Validate input
    if (!input.content || input.content.trim().length === 0) {
      throw Errors.validationError('Comment content is required', 'content');
    }

    if (input.startLine < 1) {
      throw Errors.validationError('Start line must be >= 1', 'startLine');
    }

    if (input.endLine < input.startLine) {
      throw Errors.validationError('End line must be >= start line', 'endLine');
    }

    const comment: Comment = {
      id: uuid(),
      fileId: input.fileId,
      filePath: input.filePath,
      side: input.side,
      startLine: input.startLine,
      endLine: input.endLine,
      content: input.content.trim(),
      createdAt: new Date().toISOString(),
      modifiedAt: null,
      isDeleted: false
    };

    addComment(comment);
    return comment;
  }

  get(id: string): Comment {
    const comment = getComment(id);
    if (!comment || comment.isDeleted) {
      throw Errors.commentNotFound(id);
    }
    return comment;
  }

  update(id: string, input: UpdateCommentInput): Comment {
    const existing = this.get(id);

    if (!input.content || input.content.trim().length === 0) {
      throw Errors.validationError('Comment content is required', 'content');
    }

    const updated = updateCommentState(id, {
      content: input.content.trim(),
      modifiedAt: new Date().toISOString()
    });

    if (!updated) {
      throw Errors.commentNotFound(id);
    }

    return updated;
  }

  delete(id: string): void {
    const existing = this.get(id);
    const success = deleteCommentState(id);
    if (!success) {
      throw Errors.commentNotFound(id);
    }
  }

  getAll(): Comment[] {
    return getActiveComments();
  }

  getAllIncludingDeleted(): Comment[] {
    return getAllComments();
  }

  getByFile(fileId: string): Comment[] {
    return getActiveComments().filter(c => c.fileId === fileId);
  }

  getByLine(fileId: string, side: 'original' | 'modified', lineNumber: number): Comment[] {
    return getActiveComments().filter(
      c => c.fileId === fileId &&
           c.side === side &&
           lineNumber >= c.startLine &&
           lineNumber <= c.endLine
    );
  }

  export(): CommentExport {
    const state = getState();
    const activeComments = getActiveComments();

    const exportedComments: ExportedComment[] = activeComments.map(c => ({
      filePath: c.filePath,
      side: c.side,
      startLine: c.startLine,
      endLine: c.endLine,
      content: c.content,
      createdAt: c.createdAt,
      modifiedAt: c.modifiedAt
    }));

    return {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      repository: state.repositoryPath.split('/').pop() || 'unknown',
      branch: state.currentBranch || 'unknown',
      commits: state.selectedCommits,
      comments: exportedComments
    };
  }

  import(data: CommentExport): ImportResult {
    if (data.version !== '1.0') {
      throw Errors.invalidFormat('Unsupported export version');
    }

    const imported: number[] = [];
    const errors: Array<{ index: number; filePath: string; reason: string }> = [];
    const state = getState();

    for (let i = 0; i < data.comments.length; i++) {
      const commentData = data.comments[i];

      try {
        // Find file by path
        const fileChange = Array.from(state.fileChanges.values()).find(
          f => f.path === commentData.filePath
        );

        if (!fileChange) {
          errors.push({
            index: i,
            filePath: commentData.filePath,
            reason: 'File not found in current diff'
          });
          continue;
        }

        // Create the comment
        this.create({
          fileId: fileChange.id,
          filePath: commentData.filePath,
          side: commentData.side,
          startLine: commentData.startLine,
          endLine: commentData.endLine,
          content: commentData.content
        });

        imported.push(i);
      } catch (error) {
        errors.push({
          index: i,
          filePath: commentData.filePath,
          reason: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }

    return {
      imported: imported.length,
      failed: errors.length,
      errors
    };
  }
}

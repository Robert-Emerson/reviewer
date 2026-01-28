import { Elysia } from 'elysia';
import type { ApiError } from '../models/index.js';

export class AppError extends Error {
  constructor(
    public code: string,
    message: string,
    public statusCode: number = 500,
    public field?: string,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'AppError';
  }

  toJSON(): ApiError {
    return {
      error: this.code,
      message: this.message,
      ...(this.field && { field: this.field }),
      ...(this.details && { details: this.details })
    };
  }
}

// Common error factories
export const Errors = {
  notGitRepository: (path: string) =>
    new AppError('NOT_GIT_REPOSITORY', `The specified path is not a git repository: ${path}`, 500),

  branchNotFound: (branch: string) =>
    new AppError('BRANCH_NOT_FOUND', `Branch not found: ${branch}`, 404),

  commitNotFound: (hash: string) =>
    new AppError('COMMIT_NOT_FOUND', `Commit not found: ${hash}`, 404),

  fileNotFound: (fileId: string) =>
    new AppError('FILE_NOT_FOUND', `File not found in current diff: ${fileId}`, 404),

  commentNotFound: (id: string) =>
    new AppError('COMMENT_NOT_FOUND', `Comment not found: ${id}`, 404),

  validationError: (message: string, field?: string) =>
    new AppError('VALIDATION_ERROR', message, 400, field),

  invalidFormat: (message: string) =>
    new AppError('INVALID_FORMAT', message, 400),

  gitError: (message: string) =>
    new AppError('GIT_ERROR', `Git operation failed: ${message}`, 500)
};

export function errorHandler() {
  return new Elysia({ name: 'error-handler' })
    .onError(({ error, set }) => {
      if (error instanceof AppError) {
        set.status = error.statusCode;
        return error.toJSON();
      }

      // Handle validation errors from Elysia
      if (error.name === 'ValidationError') {
        set.status = 400;
        return {
          error: 'VALIDATION_ERROR',
          message: error.message
        };
      }

      // Log unexpected errors
      console.error('Unexpected error:', error);

      set.status = 500;
      return {
        error: 'INTERNAL_ERROR',
        message: 'An unexpected error occurred'
      };
    });
}

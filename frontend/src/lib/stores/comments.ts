import type { Comment } from '../../../../backend/src/models/index.js';
import * as api from '../services/api.js';
import { notifications } from './notifications.js';

export interface PendingComment {
  fileId: string;
  filePath: string;
  side: 'original' | 'modified';
  startLine: number;
  endLine: number;
}

function createCommentStore() {
  let comments = $state<Comment[]>([]);
  let pendingComment = $state<PendingComment | null>(null);
  let editingCommentId = $state<string | null>(null);
  let isLoading = $state(false);

  async function loadComments(): Promise<void> {
    isLoading = true;
    try {
      const result = await api.getComments();
      comments = result.comments;
    } catch (error) {
      notifications.error(`Failed to load comments: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      isLoading = false;
    }
  }

  async function createComment(content: string): Promise<Comment | null> {
    if (!pendingComment) {
      notifications.error('No line selected for comment');
      return null;
    }

    isLoading = true;
    try {
      const comment = await api.createComment({
        fileId: pendingComment.fileId,
        filePath: pendingComment.filePath,
        side: pendingComment.side,
        startLine: pendingComment.startLine,
        endLine: pendingComment.endLine,
        content
      });

      comments = [...comments, comment];
      pendingComment = null;
      notifications.success('Comment added');
      return comment;
    } catch (error) {
      notifications.error(`Failed to create comment: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return null;
    } finally {
      isLoading = false;
    }
  }

  async function updateComment(id: string, content: string): Promise<Comment | null> {
    isLoading = true;
    try {
      const updated = await api.updateComment(id, content);
      comments = comments.map(c => c.id === id ? updated : c);
      editingCommentId = null;
      notifications.success('Comment updated');
      return updated;
    } catch (error) {
      notifications.error(`Failed to update comment: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return null;
    } finally {
      isLoading = false;
    }
  }

  async function deleteComment(id: string): Promise<boolean> {
    isLoading = true;
    try {
      await api.deleteComment(id);
      comments = comments.filter(c => c.id !== id);
      notifications.success('Comment deleted');
      return true;
    } catch (error) {
      notifications.error(`Failed to delete comment: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return false;
    } finally {
      isLoading = false;
    }
  }

  function startComment(fileId: string, filePath: string, side: 'original' | 'modified', startLine: number, endLine: number): void {
    pendingComment = { fileId, filePath, side, startLine, endLine };
    editingCommentId = null;
  }

  function cancelPendingComment(): void {
    pendingComment = null;
  }

  function startEditing(commentId: string): void {
    editingCommentId = commentId;
    pendingComment = null;
  }

  function cancelEditing(): void {
    editingCommentId = null;
  }

  function getCommentsForLine(fileId: string, side: 'original' | 'modified', lineNumber: number): Comment[] {
    return comments.filter(
      c => c.fileId === fileId &&
           c.side === side &&
           lineNumber >= c.startLine &&
           lineNumber <= c.endLine
    );
  }

  function getCommentsForFile(fileId: string): Comment[] {
    return comments.filter(c => c.fileId === fileId);
  }

  function hasCommentOnLine(fileId: string, side: 'original' | 'modified', lineNumber: number): boolean {
    return comments.some(
      c => c.fileId === fileId &&
           c.side === side &&
           lineNumber >= c.startLine &&
           lineNumber <= c.endLine
    );
  }

  function clearComments(): void {
    comments = [];
    pendingComment = null;
    editingCommentId = null;
  }

  return {
    get comments() { return comments; },
    get pendingComment() { return pendingComment; },
    get editingCommentId() { return editingCommentId; },
    get isLoading() { return isLoading; },
    loadComments,
    createComment,
    updateComment,
    deleteComment,
    startComment,
    cancelPendingComment,
    startEditing,
    cancelEditing,
    getCommentsForLine,
    getCommentsForFile,
    hasCommentOnLine,
    clearComments
  };
}

export const commentStore = createCommentStore();

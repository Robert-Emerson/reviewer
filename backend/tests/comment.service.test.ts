import { describe, test, expect, beforeEach } from 'bun:test';
import { CommentService } from '../src/services/comment.service.js';
import { initState, addComment, getState } from '../src/state.js';
import type { FileChange } from '../src/models/index.js';

describe('CommentService', () => {
  let service: CommentService;

  beforeEach(() => {
    // Reset state before each test
    initState('/test/repo');
    service = new CommentService();

    // Add a mock file change
    const state = getState();
    const mockFile: FileChange = {
      id: 'file-1',
      path: 'src/test.ts',
      status: 'modified',
      firstCommitHash: 'abc123',
      firstCommitTime: '2026-01-28T10:00:00Z',
      changeMagnitude: 0.5,
      originalLineCount: 100,
      modifiedLineCount: 110,
      linesAdded: 10,
      linesDeleted: 0,
      isBinary: false
    };
    state.fileChanges.set(mockFile.id, mockFile);
    state.currentBranch = 'main';
    state.selectedCommits = ['abc123'];
  });

  describe('create', () => {
    test('creates a comment with valid input', () => {
      const comment = service.create({
        fileId: 'file-1',
        filePath: 'src/test.ts',
        side: 'modified',
        startLine: 10,
        endLine: 15,
        content: 'This is a test comment'
      });

      expect(comment.id).toBeDefined();
      expect(comment.content).toBe('This is a test comment');
      expect(comment.startLine).toBe(10);
      expect(comment.endLine).toBe(15);
      expect(comment.isDeleted).toBe(false);
      expect(comment.createdAt).toBeDefined();
      expect(comment.modifiedAt).toBeNull();
    });

    test('throws error for empty content', () => {
      expect(() => service.create({
        fileId: 'file-1',
        filePath: 'src/test.ts',
        side: 'modified',
        startLine: 10,
        endLine: 15,
        content: '   '
      })).toThrow();
    });

    test('throws error for invalid line range', () => {
      expect(() => service.create({
        fileId: 'file-1',
        filePath: 'src/test.ts',
        side: 'modified',
        startLine: 15,
        endLine: 10,
        content: 'Test'
      })).toThrow();
    });

    test('trims whitespace from content', () => {
      const comment = service.create({
        fileId: 'file-1',
        filePath: 'src/test.ts',
        side: 'modified',
        startLine: 10,
        endLine: 10,
        content: '  test content  '
      });

      expect(comment.content).toBe('test content');
    });
  });

  describe('get', () => {
    test('returns existing comment', () => {
      const created = service.create({
        fileId: 'file-1',
        filePath: 'src/test.ts',
        side: 'modified',
        startLine: 10,
        endLine: 10,
        content: 'Test'
      });

      const retrieved = service.get(created.id);
      expect(retrieved.id).toBe(created.id);
      expect(retrieved.content).toBe('Test');
    });

    test('throws error for non-existent comment', () => {
      expect(() => service.get('non-existent-id')).toThrow();
    });
  });

  describe('update', () => {
    test('updates comment content', () => {
      const created = service.create({
        fileId: 'file-1',
        filePath: 'src/test.ts',
        side: 'modified',
        startLine: 10,
        endLine: 10,
        content: 'Original'
      });

      const updated = service.update(created.id, { content: 'Updated' });

      expect(updated.content).toBe('Updated');
      expect(updated.modifiedAt).not.toBeNull();
      expect(updated.createdAt).toBe(created.createdAt);
    });

    test('throws error for empty content', () => {
      const created = service.create({
        fileId: 'file-1',
        filePath: 'src/test.ts',
        side: 'modified',
        startLine: 10,
        endLine: 10,
        content: 'Original'
      });

      expect(() => service.update(created.id, { content: '' })).toThrow();
    });
  });

  describe('delete', () => {
    test('soft deletes comment', () => {
      const created = service.create({
        fileId: 'file-1',
        filePath: 'src/test.ts',
        side: 'modified',
        startLine: 10,
        endLine: 10,
        content: 'Test'
      });

      service.delete(created.id);

      // Getting should throw because it's deleted
      expect(() => service.get(created.id)).toThrow();
    });

    test('throws error for non-existent comment', () => {
      expect(() => service.delete('non-existent-id')).toThrow();
    });
  });

  describe('getAll', () => {
    test('returns only active comments', () => {
      service.create({
        fileId: 'file-1',
        filePath: 'src/test.ts',
        side: 'modified',
        startLine: 10,
        endLine: 10,
        content: 'Comment 1'
      });

      const toDelete = service.create({
        fileId: 'file-1',
        filePath: 'src/test.ts',
        side: 'modified',
        startLine: 20,
        endLine: 20,
        content: 'Comment 2'
      });

      service.delete(toDelete.id);

      const all = service.getAll();
      expect(all.length).toBe(1);
      expect(all[0].content).toBe('Comment 1');
    });
  });

  describe('export', () => {
    test('exports active comments only', () => {
      service.create({
        fileId: 'file-1',
        filePath: 'src/test.ts',
        side: 'modified',
        startLine: 10,
        endLine: 10,
        content: 'Active comment'
      });

      const toDelete = service.create({
        fileId: 'file-1',
        filePath: 'src/test.ts',
        side: 'original',
        startLine: 5,
        endLine: 5,
        content: 'Deleted comment'
      });

      service.delete(toDelete.id);

      const exported = service.export();

      expect(exported.version).toBe('1.0');
      expect(exported.comments.length).toBe(1);
      expect(exported.comments[0].content).toBe('Active comment');
    });

    test('includes metadata in export', () => {
      const exported = service.export();

      expect(exported.exportedAt).toBeDefined();
      expect(exported.branch).toBe('main');
      expect(exported.commits).toContain('abc123');
    });
  });

  describe('import', () => {
    test('imports valid comments', () => {
      const exportData = {
        version: '1.0' as const,
        exportedAt: '2026-01-28T12:00:00Z',
        repository: 'test',
        branch: 'main',
        commits: ['abc123'],
        comments: [
          {
            filePath: 'src/test.ts',
            side: 'modified' as const,
            startLine: 10,
            endLine: 15,
            content: 'Imported comment',
            createdAt: '2026-01-28T11:00:00Z',
            modifiedAt: null
          }
        ]
      };

      const result = service.import(exportData);

      expect(result.imported).toBe(1);
      expect(result.failed).toBe(0);

      const all = service.getAll();
      expect(all.length).toBe(1);
      expect(all[0].content).toBe('Imported comment');
    });

    test('reports errors for missing files', () => {
      const exportData = {
        version: '1.0' as const,
        exportedAt: '2026-01-28T12:00:00Z',
        repository: 'test',
        branch: 'main',
        commits: ['abc123'],
        comments: [
          {
            filePath: 'src/nonexistent.ts',
            side: 'modified' as const,
            startLine: 10,
            endLine: 15,
            content: 'Comment for missing file',
            createdAt: '2026-01-28T11:00:00Z',
            modifiedAt: null
          }
        ]
      };

      const result = service.import(exportData);

      expect(result.imported).toBe(0);
      expect(result.failed).toBe(1);
      expect(result.errors[0].reason).toContain('File not found');
    });

    test('imports valid comments while reporting failures', () => {
      const exportData = {
        version: '1.0' as const,
        exportedAt: '2026-01-28T12:00:00Z',
        repository: 'test',
        branch: 'main',
        commits: ['abc123'],
        comments: [
          {
            filePath: 'src/test.ts',
            side: 'modified' as const,
            startLine: 10,
            endLine: 15,
            content: 'Valid comment',
            createdAt: '2026-01-28T11:00:00Z',
            modifiedAt: null
          },
          {
            filePath: 'src/missing.ts',
            side: 'modified' as const,
            startLine: 1,
            endLine: 5,
            content: 'Invalid comment',
            createdAt: '2026-01-28T11:00:00Z',
            modifiedAt: null
          }
        ]
      };

      const result = service.import(exportData);

      expect(result.imported).toBe(1);
      expect(result.failed).toBe(1);
    });
  });
});

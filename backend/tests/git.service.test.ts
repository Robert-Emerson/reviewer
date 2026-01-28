import { describe, test, expect, beforeAll } from 'bun:test';
import { GitService } from '../src/services/git.service.js';
import { mkdtemp, rm } from 'fs/promises';
import { tmpdir } from 'os';
import { join } from 'path';
import { execSync } from 'child_process';

describe('GitService', () => {
  describe('isValidRepo', () => {
    test('returns true for a valid git repository', async () => {
      // Use the current repository as a test
      const service = new GitService(process.cwd());
      const isValid = await service.isValidRepo();
      expect(isValid).toBe(true);
    });

    test('returns false for a non-git directory', async () => {
      // Create a temporary directory that is not a git repo
      const tempDir = await mkdtemp(join(tmpdir(), 'git-test-'));
      try {
        const service = new GitService(tempDir);
        const isValid = await service.isValidRepo();
        expect(isValid).toBe(false);
      } finally {
        await rm(tempDir, { recursive: true });
      }
    });

    test('returns false for non-existent directory', async () => {
      const service = new GitService('/non/existent/path');
      const isValid = await service.isValidRepo();
      expect(isValid).toBe(false);
    });
  });

  describe('getBranches', () => {
    test('returns branches for valid repository', async () => {
      const service = new GitService(process.cwd());
      const branches = await service.getBranches();

      expect(Array.isArray(branches)).toBe(true);
      expect(branches.length).toBeGreaterThan(0);

      // Check branch structure
      const branch = branches[0];
      expect(branch).toHaveProperty('name');
      expect(branch).toHaveProperty('isHead');
      expect(branch).toHaveProperty('commitCount');
    });

    test('marks current branch as head', async () => {
      const service = new GitService(process.cwd());
      const branches = await service.getBranches();

      const headBranch = branches.find(b => b.isHead);
      expect(headBranch).toBeDefined();
    });
  });

  describe('getCommits', () => {
    test('returns commits for a branch', async () => {
      const service = new GitService(process.cwd());
      const branches = await service.getBranches();
      const headBranch = branches.find(b => b.isHead);

      if (headBranch) {
        const result = await service.getCommits(headBranch.name, 10, 0);

        expect(result.commits).toBeDefined();
        expect(Array.isArray(result.commits)).toBe(true);
        expect(typeof result.total).toBe('number');
        expect(typeof result.hasMore).toBe('boolean');

        if (result.commits.length > 0) {
          const commit = result.commits[0];
          expect(commit).toHaveProperty('hash');
          expect(commit).toHaveProperty('shortHash');
          expect(commit).toHaveProperty('message');
          expect(commit).toHaveProperty('author');
          expect(commit).toHaveProperty('timestamp');
        }
      }
    });
  });
});

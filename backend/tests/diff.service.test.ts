import { describe, test, expect } from 'bun:test';
import { DiffService } from '../src/services/diff.service.js';
import { GitService } from '../src/services/git.service.js';
import type { FileChange } from '../src/models/index.js';

describe('DiffService', () => {
  describe('sortFilesByTimeline', () => {
    const mockGitService = new GitService(process.cwd());
    const diffService = new DiffService(mockGitService);

    test('sorts files by firstCommitTime ascending', () => {
      const files: FileChange[] = [
        {
          id: '1',
          path: 'later.ts',
          status: 'modified',
          firstCommitHash: 'abc',
          firstCommitTime: '2026-01-28T12:00:00Z',
          changeMagnitude: 0.5,
          originalLineCount: 100,
          modifiedLineCount: 120,
          linesAdded: 20,
          linesDeleted: 0,
          isBinary: false
        },
        {
          id: '2',
          path: 'earlier.ts',
          status: 'modified',
          firstCommitHash: 'def',
          firstCommitTime: '2026-01-28T10:00:00Z',
          changeMagnitude: 0.3,
          originalLineCount: 50,
          modifiedLineCount: 55,
          linesAdded: 5,
          linesDeleted: 0,
          isBinary: false
        }
      ];

      const sorted = diffService.sortFilesByTimeline(files);

      expect(sorted[0].path).toBe('earlier.ts');
      expect(sorted[1].path).toBe('later.ts');
    });

    test('uses changeMagnitude as secondary sort when times are equal', () => {
      const files: FileChange[] = [
        {
          id: '1',
          path: 'small-change.ts',
          status: 'modified',
          firstCommitHash: 'abc',
          firstCommitTime: '2026-01-28T10:00:00Z',
          changeMagnitude: 0.1,
          originalLineCount: 100,
          modifiedLineCount: 110,
          linesAdded: 10,
          linesDeleted: 0,
          isBinary: false
        },
        {
          id: '2',
          path: 'big-change.ts',
          status: 'modified',
          firstCommitHash: 'def',
          firstCommitTime: '2026-01-28T10:00:00Z',
          changeMagnitude: 0.8,
          originalLineCount: 50,
          modifiedLineCount: 90,
          linesAdded: 40,
          linesDeleted: 0,
          isBinary: false
        }
      ];

      const sorted = diffService.sortFilesByTimeline(files);

      // Same time, so sorted by changeMagnitude descending (biggest change first)
      expect(sorted[0].path).toBe('big-change.ts');
      expect(sorted[1].path).toBe('small-change.ts');
    });

    test('handles mixed timestamps and magnitudes', () => {
      const files: FileChange[] = [
        {
          id: '1',
          path: 'middle-time-small.ts',
          status: 'modified',
          firstCommitHash: 'a',
          firstCommitTime: '2026-01-28T11:00:00Z',
          changeMagnitude: 0.1,
          originalLineCount: 100,
          modifiedLineCount: 110,
          linesAdded: 10,
          linesDeleted: 0,
          isBinary: false
        },
        {
          id: '2',
          path: 'early-time.ts',
          status: 'added',
          firstCommitHash: 'b',
          firstCommitTime: '2026-01-28T09:00:00Z',
          changeMagnitude: 1.0,
          originalLineCount: 0,
          modifiedLineCount: 50,
          linesAdded: 50,
          linesDeleted: 0,
          isBinary: false
        },
        {
          id: '3',
          path: 'middle-time-big.ts',
          status: 'modified',
          firstCommitHash: 'c',
          firstCommitTime: '2026-01-28T11:00:00Z',
          changeMagnitude: 0.9,
          originalLineCount: 100,
          modifiedLineCount: 190,
          linesAdded: 90,
          linesDeleted: 0,
          isBinary: false
        }
      ];

      const sorted = diffService.sortFilesByTimeline(files);

      expect(sorted[0].path).toBe('early-time.ts'); // Earliest
      expect(sorted[1].path).toBe('middle-time-big.ts'); // Same time, bigger change
      expect(sorted[2].path).toBe('middle-time-small.ts'); // Same time, smaller change
    });
  });

  describe('calculateChangeMagnitude', () => {
    const mockGitService = new GitService(process.cwd());
    const diffService = new DiffService(mockGitService);

    test('returns 1.0 for new files', () => {
      const magnitude = diffService.calculateChangeMagnitude(0, 50, 0);
      expect(magnitude).toBe(1.0);
    });

    test('calculates correct ratio for modifications', () => {
      const magnitude = diffService.calculateChangeMagnitude(100, 20, 10);
      expect(magnitude).toBe(0.3); // (20 + 10) / 100 = 0.3
    });

    test('caps at 1.0 for massive changes', () => {
      const magnitude = diffService.calculateChangeMagnitude(10, 50, 50);
      expect(magnitude).toBe(1.0); // Would be 10.0, capped at 1.0
    });

    test('handles deleted files', () => {
      const magnitude = diffService.calculateChangeMagnitude(100, 0, 100);
      expect(magnitude).toBe(1.0);
    });
  });
});

import { describe, test, expect } from 'vitest';
import {
  createSingleLineSelection,
  createRangeSelection,
  extendSelection,
  isLineInSelection,
  formatSelectionRange,
  getSelectionLineCount
} from '../src/lib/utils/lineSelection.js';

describe('lineSelection utility', () => {
  describe('createSingleLineSelection', () => {
    test('creates selection for single line', () => {
      const selection = createSingleLineSelection('file-1', 'modified', 10);

      expect(selection.fileId).toBe('file-1');
      expect(selection.side).toBe('modified');
      expect(selection.startLine).toBe(10);
      expect(selection.endLine).toBe(10);
    });
  });

  describe('createRangeSelection', () => {
    test('creates selection with anchor before current', () => {
      const selection = createRangeSelection('file-1', 'original', 5, 15);

      expect(selection.startLine).toBe(5);
      expect(selection.endLine).toBe(15);
    });

    test('creates selection with anchor after current', () => {
      const selection = createRangeSelection('file-1', 'original', 15, 5);

      expect(selection.startLine).toBe(5);
      expect(selection.endLine).toBe(15);
    });

    test('handles same line selection', () => {
      const selection = createRangeSelection('file-1', 'modified', 10, 10);

      expect(selection.startLine).toBe(10);
      expect(selection.endLine).toBe(10);
    });
  });

  describe('extendSelection', () => {
    test('extends selection downward', () => {
      const initial = createSingleLineSelection('file-1', 'modified', 10);
      const extended = extendSelection(initial, 20);

      expect(extended.startLine).toBe(10);
      expect(extended.endLine).toBe(20);
    });

    test('extends selection upward', () => {
      const initial = createSingleLineSelection('file-1', 'modified', 10);
      const extended = extendSelection(initial, 5);

      expect(extended.startLine).toBe(5);
      expect(extended.endLine).toBe(10);
    });

    test('keeps same side and fileId', () => {
      const initial = createSingleLineSelection('file-1', 'original', 10);
      const extended = extendSelection(initial, 20);

      expect(extended.fileId).toBe('file-1');
      expect(extended.side).toBe('original');
    });
  });

  describe('isLineInSelection', () => {
    test('returns true for line in selection', () => {
      const selection = createRangeSelection('file-1', 'modified', 5, 15);

      expect(isLineInSelection(selection, 'file-1', 'modified', 10)).toBe(true);
      expect(isLineInSelection(selection, 'file-1', 'modified', 5)).toBe(true);
      expect(isLineInSelection(selection, 'file-1', 'modified', 15)).toBe(true);
    });

    test('returns false for line outside selection', () => {
      const selection = createRangeSelection('file-1', 'modified', 5, 15);

      expect(isLineInSelection(selection, 'file-1', 'modified', 4)).toBe(false);
      expect(isLineInSelection(selection, 'file-1', 'modified', 16)).toBe(false);
    });

    test('returns false for different file', () => {
      const selection = createRangeSelection('file-1', 'modified', 5, 15);

      expect(isLineInSelection(selection, 'file-2', 'modified', 10)).toBe(false);
    });

    test('returns false for different side', () => {
      const selection = createRangeSelection('file-1', 'modified', 5, 15);

      expect(isLineInSelection(selection, 'file-1', 'original', 10)).toBe(false);
    });

    test('returns false for null selection', () => {
      expect(isLineInSelection(null, 'file-1', 'modified', 10)).toBe(false);
    });
  });

  describe('formatSelectionRange', () => {
    test('formats single line selection', () => {
      const selection = createSingleLineSelection('file-1', 'modified', 10);

      expect(formatSelectionRange(selection)).toBe('Modified line 10');
    });

    test('formats range selection', () => {
      const selection = createRangeSelection('file-1', 'original', 5, 15);

      expect(formatSelectionRange(selection)).toBe('Original lines 5-15');
    });
  });

  describe('getSelectionLineCount', () => {
    test('returns 1 for single line', () => {
      const selection = createSingleLineSelection('file-1', 'modified', 10);

      expect(getSelectionLineCount(selection)).toBe(1);
    });

    test('returns correct count for range', () => {
      const selection = createRangeSelection('file-1', 'modified', 5, 15);

      expect(getSelectionLineCount(selection)).toBe(11);
    });
  });
});

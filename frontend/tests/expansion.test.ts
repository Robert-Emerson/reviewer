import { describe, test, expect } from 'vitest';
import {
  calculateLinesToReveal,
  calculateExpansion,
  calculateCollapsedRegions
} from '../src/lib/utils/expansion.js';

describe('expansion utility', () => {
  describe('calculateLinesToReveal', () => {
    test('first click reveals 10 lines', () => {
      expect(calculateLinesToReveal(1)).toBe(10);
    });

    test('second click reveals 20 lines', () => {
      expect(calculateLinesToReveal(2)).toBe(20);
    });

    test('third click reveals 30 lines', () => {
      expect(calculateLinesToReveal(3)).toBe(30);
    });

    test('nth click reveals n*10 lines', () => {
      expect(calculateLinesToReveal(5)).toBe(50);
      expect(calculateLinesToReveal(10)).toBe(100);
    });
  });

  describe('calculateExpansion', () => {
    test('expands equally above and below', () => {
      const state = {
        clickCount: 0,
        startLine: 50,
        endLine: 60,
        originalStartLine: 20,
        originalEndLine: 80
      };

      const result = calculateExpansion(state, 100);

      expect(result.linesToReveal).toBe(10);
      // 5 lines above, 5 lines below
      expect(result.newStartLine).toBe(45);
      expect(result.newEndLine).toBe(65);
      expect(result.isFullyExpanded).toBe(false);
    });

    test('clamps to file boundaries', () => {
      const state = {
        clickCount: 9, // Would reveal 100 lines
        startLine: 5,
        endLine: 10,
        originalStartLine: 1,
        originalEndLine: 20
      };

      const result = calculateExpansion(state, 20);

      expect(result.newStartLine).toBe(1); // Clamped to start
      expect(result.newEndLine).toBe(20); // Would go to 60, clamped to 20
    });

    test('marks as fully expanded when boundaries reached', () => {
      const state = {
        clickCount: 0,
        startLine: 5,
        endLine: 15,
        originalStartLine: 1,
        originalEndLine: 20
      };

      const result = calculateExpansion(state, 20);

      expect(result.isFullyExpanded).toBe(true);
    });

    test('progressive expansion increases with each click', () => {
      let state = {
        clickCount: 0,
        startLine: 100,
        endLine: 110,
        originalStartLine: 50,
        originalEndLine: 150
      };

      // First click
      let result = calculateExpansion(state, 200);
      expect(result.linesToReveal).toBe(10);
      expect(result.newEndLine - result.newStartLine).toBeGreaterThan(
        state.endLine - state.startLine
      );

      // Update state for next click
      state = {
        ...state,
        clickCount: 1,
        startLine: result.newStartLine,
        endLine: result.newEndLine
      };

      // Second click
      result = calculateExpansion(state, 200);
      expect(result.linesToReveal).toBe(20);
    });
  });

  describe('calculateCollapsedRegions', () => {
    test('returns empty for no changes', () => {
      const regions = calculateCollapsedRegions(100, []);
      expect(regions).toEqual([]);
    });

    test('returns empty for empty file', () => {
      const regions = calculateCollapsedRegions(0, [5, 10]);
      expect(regions).toEqual([]);
    });

    test('creates collapsed region for gap between changes', () => {
      // Changes at lines 5 and 80
      // With 10 lines context:
      // - Change at 5: visible 1-15
      // - Change at 80: visible 70-90
      // Gap between: 16-69
      // Trailing: 91-100
      const regions = calculateCollapsedRegions(100, [5, 80], 10);

      // Should have 2 regions: gap between changes and trailing
      expect(regions.length).toBe(2);
      expect(regions[0][0]).toBe(16); // After context of first change
      expect(regions[0][1]).toBe(69); // Before context of second change
      expect(regions[1][0]).toBe(91); // After context of second change
      expect(regions[1][1]).toBe(100); // End of file
    });

    test('handles consecutive changes', () => {
      // Changes at lines 10, 11, 12 (consecutive)
      const regions = calculateCollapsedRegions(100, [10, 11, 12], 10);

      // Should have a region before (if file starts early) and after
      // With context 10, visible is 1-22, so collapse 23-100
      expect(regions.length).toBeGreaterThanOrEqual(1);
    });

    test('does not create tiny collapsed regions', () => {
      // Changes close together that don't leave enough gap
      const regions = calculateCollapsedRegions(30, [5, 15, 25], 5);

      // All gaps are too small (less than 3 lines)
      expect(regions.every(([start, end]) => end - start >= 3)).toBe(true);
    });
  });
});

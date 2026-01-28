export interface ExpansionState {
  clickCount: number;
  startLine: number;
  endLine: number;
  originalStartLine: number;
  originalEndLine: number;
}

export interface ExpansionResult {
  linesToReveal: number;
  newStartLine: number;
  newEndLine: number;
  isFullyExpanded: boolean;
}

/**
 * Calculate the number of lines to reveal based on click count.
 * Uses the n*10 formula where n is the click count.
 *
 * @param clickCount - Number of times the region has been clicked (1-indexed)
 * @returns Number of lines to reveal
 */
export function calculateLinesToReveal(clickCount: number): number {
  return clickCount * 10;
}

/**
 * Calculate the expansion result for a collapsed region.
 * Lines are revealed equally above and below the collapsed indicator.
 *
 * @param state - Current state of the collapsed region
 * @param totalLines - Total number of lines in the file
 * @returns The expansion result with new boundaries
 */
export function calculateExpansion(
  state: ExpansionState,
  totalLines: number
): ExpansionResult {
  const newClickCount = state.clickCount + 1;
  const linesToReveal = calculateLinesToReveal(newClickCount);

  // Split lines equally above and below
  const linesToRevealAbove = Math.floor(linesToReveal / 2);
  const linesToRevealBelow = Math.ceil(linesToReveal / 2);

  // Calculate new boundaries, clamping to file limits
  const newStartLine = Math.max(1, state.startLine - linesToRevealAbove);
  const newEndLine = Math.min(totalLines, state.endLine + linesToRevealBelow);

  // Check if the region is now fully expanded
  // A region is fully expanded if it would show all remaining hidden lines
  const isFullyExpanded =
    newStartLine <= state.originalStartLine &&
    newEndLine >= state.originalEndLine;

  return {
    linesToReveal,
    newStartLine,
    newEndLine,
    isFullyExpanded
  };
}

/**
 * Determine if a line should be shown based on expansion state.
 *
 * @param lineNumber - The line number to check
 * @param state - Current expansion state
 * @param contextLines - Number of context lines to show (default: 10)
 * @returns Whether the line should be visible
 */
export function isLineVisible(
  lineNumber: number,
  state: ExpansionState,
  contextLines: number = 10
): boolean {
  // Lines before the collapsed region (context above)
  if (lineNumber < state.startLine - contextLines) {
    return false;
  }

  // Lines after the collapsed region (context below)
  if (lineNumber > state.endLine + contextLines) {
    return false;
  }

  // Lines within the expanded range
  if (lineNumber >= state.startLine && lineNumber <= state.endLine) {
    return true;
  }

  return true;
}

/**
 * Calculate which lines should be collapsed based on diff hunks.
 * Unchanged lines that are far from any change should be collapsed.
 *
 * @param totalLines - Total lines in the file
 * @param changedLineNumbers - Array of line numbers that have changes
 * @param contextLines - Number of context lines to show around changes (default: 10)
 * @returns Array of [startLine, endLine] tuples for collapsed regions
 */
export function calculateCollapsedRegions(
  totalLines: number,
  changedLineNumbers: number[],
  contextLines: number = 10
): Array<[number, number]> {
  if (changedLineNumbers.length === 0 || totalLines === 0) {
    return [];
  }

  // Sort change line numbers
  const sortedChanges = [...changedLineNumbers].sort((a, b) => a - b);

  const regions: Array<[number, number]> = [];
  let lastVisibleLine = 0;

  for (let i = 0; i < sortedChanges.length; i++) {
    const changeStart = sortedChanges[i];

    // Find consecutive changes
    let changeEnd = changeStart;
    while (i + 1 < sortedChanges.length && sortedChanges[i + 1] <= changeEnd + 1) {
      i++;
      changeEnd = sortedChanges[i];
    }

    // Calculate visible range for this change
    const visibleStart = Math.max(1, changeStart - contextLines);
    const visibleEnd = Math.min(totalLines, changeEnd + contextLines);

    // Check if there's a gap between last visible line and this visible start
    if (visibleStart > lastVisibleLine + 1) {
      const gapStart = lastVisibleLine + 1;
      const gapEnd = visibleStart - 1;

      // Only create a collapsed region if the gap is meaningful (more than 3 lines)
      if (gapEnd - gapStart >= 3) {
        regions.push([gapStart, gapEnd]);
      }
    }

    lastVisibleLine = visibleEnd;
  }

  // Check for trailing gap after last change
  if (lastVisibleLine < totalLines) {
    const gapStart = lastVisibleLine + 1;
    const gapEnd = totalLines;

    if (gapEnd - gapStart >= 3) {
      regions.push([gapStart, gapEnd]);
    }
  }

  return regions;
}

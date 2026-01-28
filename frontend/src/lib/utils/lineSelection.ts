export interface LineSelection {
  fileId: string;
  side: 'original' | 'modified';
  startLine: number;
  endLine: number;
}

export interface SelectionState {
  isSelecting: boolean;
  anchorLine: number | null;
  currentLine: number | null;
}

/**
 * Create a line selection from a single click
 */
export function createSingleLineSelection(
  fileId: string,
  side: 'original' | 'modified',
  lineNumber: number
): LineSelection {
  return {
    fileId,
    side,
    startLine: lineNumber,
    endLine: lineNumber
  };
}

/**
 * Create a line selection from a range (shift-click or drag)
 */
export function createRangeSelection(
  fileId: string,
  side: 'original' | 'modified',
  anchorLine: number,
  currentLine: number
): LineSelection {
  const startLine = Math.min(anchorLine, currentLine);
  const endLine = Math.max(anchorLine, currentLine);

  return {
    fileId,
    side,
    startLine,
    endLine
  };
}

/**
 * Extend an existing selection to include a new line (for shift-click)
 */
export function extendSelection(
  existing: LineSelection,
  newLine: number
): LineSelection {
  const startLine = Math.min(existing.startLine, newLine);
  const endLine = Math.max(existing.endLine, newLine);

  return {
    ...existing,
    startLine,
    endLine
  };
}

/**
 * Check if a line is within a selection
 */
export function isLineInSelection(
  selection: LineSelection | null,
  fileId: string,
  side: 'original' | 'modified',
  lineNumber: number
): boolean {
  if (!selection) return false;

  return (
    selection.fileId === fileId &&
    selection.side === side &&
    lineNumber >= selection.startLine &&
    lineNumber <= selection.endLine
  );
}

/**
 * Format selection for display
 */
export function formatSelectionRange(selection: LineSelection): string {
  const sideLabel = selection.side === 'original' ? 'Original' : 'Modified';

  if (selection.startLine === selection.endLine) {
    return `${sideLabel} line ${selection.startLine}`;
  }

  return `${sideLabel} lines ${selection.startLine}-${selection.endLine}`;
}

/**
 * Get the number of lines in a selection
 */
export function getSelectionLineCount(selection: LineSelection): number {
  return selection.endLine - selection.startLine + 1;
}

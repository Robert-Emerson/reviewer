export interface CollapsedRegion {
  id: string;
  fileId: string;
  startLine: number;
  endLine: number;
  clickCount: number;
  side: 'original' | 'modified' | 'both';
  visibleLinesAbove: number;
  visibleLinesBelow: number;
}

export interface ExpansionResult {
  newVisibleLinesAbove: number;
  newVisibleLinesBelow: number;
  newStartLine: number;
  newEndLine: number;
  isFullyExpanded: boolean;
}

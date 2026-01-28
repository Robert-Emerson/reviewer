export type LineType = 'unchanged' | 'added' | 'deleted' | 'context';

export interface LineDiff {
  type: LineType;
  originalLineNumber: number | null;
  modifiedLineNumber: number | null;
  content: string;
  highlightedContent: string;
  commitHash?: string;
}

export interface DiffHunk {
  originalStart: number;
  originalCount: number;
  modifiedStart: number;
  modifiedCount: number;
  lines: LineDiff[];
}

export interface FileDiff {
  fileId: string;
  path: string;
  language: string;
  hunks: DiffHunk[];
  originalContent: string;
  modifiedContent: string;
  isBinary: boolean;
}

// Branch - represents a git branch in the repository
export interface Branch {
  name: string;
  isHead: boolean;
  commitCount: number;
}

// Commit - a single git commit with metadata
export interface Commit {
  hash: string;
  shortHash: string;
  message: string;
  summary: string;
  author: string;
  authorEmail: string;
  timestamp: string;
  parentHashes: string[];
}

// FileChange - a file that was modified across one or more selected commits
export type FileStatus = 'added' | 'modified' | 'deleted' | 'renamed' | 'copied';

export interface FileChange {
  id: string;
  path: string;
  status: FileStatus;
  oldPath?: string;
  firstCommitHash: string;
  firstCommitTime: string;
  changeMagnitude: number;
  originalLineCount: number;
  modifiedLineCount: number;
  linesAdded: number;
  linesDeleted: number;
  isBinary: boolean;
}

// LineDiff - a single line in the diff view
export type LineType = 'unchanged' | 'added' | 'deleted' | 'context';

export interface LineDiff {
  type: LineType;
  originalLineNumber: number | null;
  modifiedLineNumber: number | null;
  content: string;
  highlightedContent: string;
  commitHash?: string;
}

// DiffHunk - a contiguous block of changes in a file
export interface DiffHunk {
  originalStart: number;
  originalCount: number;
  modifiedStart: number;
  modifiedCount: number;
  lines: LineDiff[];
}

// FileDiff - complete diff data for a single file
export interface FileDiff {
  fileId: string;
  path: string;
  language: string;
  hunks: DiffHunk[];
  originalContent: string;
  modifiedContent: string;
}

// CollapsedRegion - tracks expandable collapsed sections in the UI
export interface CollapsedRegion {
  id: string;
  fileId: string;
  startLine: number;
  endLine: number;
  clickCount: number;
  side: 'original' | 'modified' | 'both';
}

// Comment - user feedback on code lines
export interface Comment {
  id: string;
  fileId: string;
  filePath: string;
  side: 'original' | 'modified';
  startLine: number;
  endLine: number;
  content: string;
  createdAt: string;
  modifiedAt: string | null;
  isDeleted: boolean;
}

// CommentExport - schema for exported JSON file
export interface ExportedComment {
  filePath: string;
  side: 'original' | 'modified';
  startLine: number;
  endLine: number;
  content: string;
  createdAt: string;
  modifiedAt: string | null;
}

export interface CommentExport {
  version: '1.0';
  exportedAt: string;
  repository: string;
  branch: string;
  commits: string[];
  comments: ExportedComment[];
}

// Notification - user-facing message in the notification area
export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  message: string;
  timestamp: string;
  autoDismiss: boolean;
  dismissAfterMs: number;
}

// Blame line - line-by-line commit attribution
export interface BlameLine {
  lineNumber: number;
  commitHash: string;
  commitSummary: string;
  author: string;
  timestamp: string;
}

// API Error response
export interface ApiError {
  error: string;
  message: string;
  field?: string;
  details?: Record<string, unknown>;
}

// Repository info response
export interface RepositoryInfo {
  path: string;
  name: string;
  branches: Branch[];
}

// Commits response
export interface CommitsResponse {
  branch: string;
  commits: Commit[];
  total: number;
  hasMore: boolean;
}

// Diff response
export interface DiffResponse {
  baseCommit: string;
  targetCommit: string;
  files: FileChange[];
}

// Blame response
export interface BlameResponse {
  fileId: string;
  side: 'original' | 'modified';
  lines: BlameLine[];
}

// Import result
export interface ImportResult {
  imported: number;
  failed: number;
  errors: Array<{
    index: number;
    filePath: string;
    reason: string;
  }>;
}

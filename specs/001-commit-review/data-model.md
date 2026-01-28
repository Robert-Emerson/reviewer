# Data Model: Git Commit Review Application

**Feature**: 001-commit-review
**Date**: 2026-01-28

## Entities

### Branch

Represents a git branch in the repository.

```typescript
interface Branch {
  name: string;           // e.g., "main", "feature/add-auth"
  isHead: boolean;        // Currently checked out branch
  commitCount: number;    // Total commits on this branch
}
```

**Source**: Git repository (read-only)

---

### Commit

A single git commit with metadata.

```typescript
interface Commit {
  hash: string;           // Full SHA-1 hash (40 chars)
  shortHash: string;      // Abbreviated hash (7 chars)
  message: string;        // Full commit message
  summary: string;        // First line of message
  author: string;         // Author name
  authorEmail: string;    // Author email
  timestamp: string;      // ISO 8601 timestamp
  parentHashes: string[]; // Parent commit hashes (usually 1, 2 for merges)
}
```

**Source**: Git repository (read-only)

---

### FileChange

A file that was modified across one or more selected commits.

```typescript
interface FileChange {
  id: string;                    // UUID for frontend reference
  path: string;                  // Relative file path from repo root
  status: FileStatus;            // Type of change
  oldPath?: string;              // Previous path if renamed
  firstCommitHash: string;       // Earliest commit affecting this file
  firstCommitTime: string;       // ISO 8601 timestamp of first commit
  changeMagnitude: number;       // 0.0-1.0 (lines changed / original size)
  originalLineCount: number;     // Lines in original file (0 if new)
  modifiedLineCount: number;     // Lines in modified file (0 if deleted)
  linesAdded: number;            // Count of added lines
  linesDeleted: number;          // Count of deleted lines
  isBinary: boolean;             // True if binary file
}

type FileStatus = 'added' | 'modified' | 'deleted' | 'renamed' | 'copied';
```

**Derived from**: Git diff between base and target commits
**Sorting**: Primary by `firstCommitTime` (ascending), secondary by `changeMagnitude` (descending)

---

### LineDiff

A single line in the diff view.

```typescript
interface LineDiff {
  type: LineType;
  originalLineNumber: number | null;  // null if line doesn't exist in original
  modifiedLineNumber: number | null;  // null if line doesn't exist in modified
  content: string;                    // Raw line content
  highlightedContent: string;         // HTML with syntax highlighting
  commitHash?: string;                // Commit that introduced/changed this line
}

type LineType = 'unchanged' | 'added' | 'deleted' | 'context';
```

---

### DiffHunk

A contiguous block of changes in a file.

```typescript
interface DiffHunk {
  originalStart: number;      // Starting line in original file
  originalCount: number;      // Number of lines from original
  modifiedStart: number;      // Starting line in modified file
  modifiedCount: number;      // Number of lines in modified
  lines: LineDiff[];          // All lines in this hunk
}
```

---

### FileDiff

Complete diff data for a single file.

```typescript
interface FileDiff {
  fileId: string;             // References FileChange.id
  path: string;
  language: string;           // Detected language for highlighting
  hunks: DiffHunk[];
  originalContent: string;    // Full original file content
  modifiedContent: string;    // Full modified file content
}
```

---

### CollapsedRegion

Tracks expandable collapsed sections in the UI.

```typescript
interface CollapsedRegion {
  id: string;                 // UUID
  fileId: string;             // References FileChange.id
  startLine: number;          // First hidden line number
  endLine: number;            // Last hidden line number
  clickCount: number;         // Times user has clicked to expand
  side: 'original' | 'modified' | 'both';
}
```

**State**: Frontend only (UI state)

---

### Comment

User feedback on code lines.

```typescript
interface Comment {
  id: string;                 // UUID
  fileId: string;             // References FileChange.id
  filePath: string;           // File path for export portability
  side: 'original' | 'modified';
  startLine: number;          // First line of comment range
  endLine: number;            // Last line (same as startLine for single-line)
  content: string;            // Markdown text
  createdAt: string;          // ISO 8601 timestamp
  modifiedAt: string | null;  // ISO 8601 timestamp if edited
  isDeleted: boolean;         // Soft delete flag
}
```

**State**: Backend (authoritative), synced to frontend
**Export**: Only non-deleted comments included

---

### CommentExport

Schema for exported JSON file.

```typescript
interface CommentExport {
  version: '1.0';
  exportedAt: string;         // ISO 8601 UTC timestamp
  repository: string;         // Repository path or name
  branch: string;             // Branch name at time of export
  commits: string[];          // Commit hashes that were reviewed
  comments: ExportedComment[];
}

interface ExportedComment {
  filePath: string;
  side: 'original' | 'modified';
  startLine: number;
  endLine: number;
  content: string;
  createdAt: string;
  modifiedAt: string | null;
}
```

---

### Notification

User-facing message in the notification area.

```typescript
interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  message: string;
  timestamp: string;
  autoDismiss: boolean;       // Auto-hide after timeout
  dismissAfterMs: number;     // Milliseconds until auto-dismiss (default: 5000)
}
```

**State**: Frontend only

---

## State Management

### Backend State (In-Memory)

```typescript
interface AppState {
  repositoryPath: string;
  currentBranch: string | null;
  selectedCommits: string[];
  comments: Map<string, Comment>;  // Keyed by comment ID
}
```

### Frontend State (Svelte Stores)

```typescript
// Git Store (writable)
interface GitState {
  branches: Branch[];
  commits: Commit[];
  selectedBranch: string | null;
  selectedCommitHashes: string[];
  fileChanges: FileChange[];
  currentFileDiff: FileDiff | null;
  selectedFileId: string | null;
  isLoading: boolean;
}

// Comment Store (writable)
interface CommentState {
  comments: Comment[];
  pendingComment: Partial<Comment> | null;  // Comment being edited
}

// UI Store (writable)
interface UIState {
  collapsedRegions: Map<string, CollapsedRegion>;
  selectedLines: SelectedLineRange | null;
  notifications: Notification[];
}

interface SelectedLineRange {
  fileId: string;
  side: 'original' | 'modified';
  startLine: number;
  endLine: number;
}
```

---

## Validation Rules

| Entity | Field | Rule |
|--------|-------|------|
| Comment | content | Required, non-empty after trim |
| Comment | startLine | Must be >= 1 |
| Comment | endLine | Must be >= startLine |
| CommentExport | version | Must equal '1.0' |
| FileChange | changeMagnitude | Must be 0.0-1.0 inclusive |

---

## State Transitions

### Comment Lifecycle

```
[none] --create--> [active] --edit--> [active (modified)]
                      |
                      +--delete--> [deleted]

[deleted] ---(export)---> (excluded from export)
[deleted] ---(import)---> (not imported)
```

### File Selection Flow

```
[no selection] --select branch--> [branch selected]
               --select commits--> [commits selected]
               --load diff--> [files loaded]
               --select file--> [diff displayed]
```

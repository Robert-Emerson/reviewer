import type { Comment, FileChange } from './models/index.js';

export interface AppState {
  repositoryPath: string;
  currentBranch: string | null;
  selectedCommits: string[];
  comments: Map<string, Comment>;
  fileChanges: Map<string, FileChange>;
  baseCommit: string | null;
  targetCommit: string | null;
}

// In-memory state store
let state: AppState = {
  repositoryPath: '',
  currentBranch: null,
  selectedCommits: [],
  comments: new Map(),
  fileChanges: new Map(),
  baseCommit: null,
  targetCommit: null
};

export function initState(repositoryPath: string): void {
  state = {
    repositoryPath,
    currentBranch: null,
    selectedCommits: [],
    comments: new Map(),
    fileChanges: new Map(),
    baseCommit: null,
    targetCommit: null
  };
}

export function getState(): AppState {
  return state;
}

export function updateState(updates: Partial<AppState>): void {
  state = { ...state, ...updates };
}

// Comment operations
export function addComment(comment: Comment): void {
  state.comments.set(comment.id, comment);
}

export function getComment(id: string): Comment | undefined {
  return state.comments.get(id);
}

export function updateComment(id: string, updates: Partial<Comment>): Comment | null {
  const existing = state.comments.get(id);
  if (!existing) return null;

  const updated = { ...existing, ...updates };
  state.comments.set(id, updated);
  return updated;
}

export function deleteComment(id: string): boolean {
  const existing = state.comments.get(id);
  if (!existing) return false;

  existing.isDeleted = true;
  return true;
}

export function getAllComments(): Comment[] {
  return Array.from(state.comments.values());
}

export function getActiveComments(): Comment[] {
  return Array.from(state.comments.values()).filter(c => !c.isDeleted);
}

// File change operations
export function setFileChanges(files: FileChange[]): void {
  state.fileChanges.clear();
  files.forEach(f => state.fileChanges.set(f.id, f));
}

export function getFileChange(id: string): FileChange | undefined {
  return state.fileChanges.get(id);
}

export function getAllFileChanges(): FileChange[] {
  return Array.from(state.fileChanges.values());
}

export function clearSession(): void {
  state.currentBranch = null;
  state.selectedCommits = [];
  state.comments.clear();
  state.fileChanges.clear();
  state.baseCommit = null;
  state.targetCommit = null;
}

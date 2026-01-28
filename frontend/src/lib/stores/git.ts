import type { Branch, Commit, FileChange, FileDiff, BlameLine } from '../../../../backend/src/models/index.js';
import * as api from '../services/api.js';
import { notifications } from './notifications.js';

export interface GitState {
  branches: Branch[];
  commits: Commit[];
  selectedBranch: string | null;
  selectedCommitHashes: string[];
  fileChanges: FileChange[];
  currentFileDiff: FileDiff | null;
  selectedFileId: string | null;
  blameLines: BlameLine[];
  isLoading: boolean;
  repositoryName: string;
  repositoryPath: string;
}

function createGitStore() {
  let state = $state<GitState>({
    branches: [],
    commits: [],
    selectedBranch: null,
    selectedCommitHashes: [],
    fileChanges: [],
    currentFileDiff: null,
    selectedFileId: null,
    blameLines: [],
    isLoading: false,
    repositoryName: '',
    repositoryPath: ''
  });

  async function loadRepository(): Promise<void> {
    state.isLoading = true;
    try {
      const repo = await api.getRepository();
      state.branches = repo.branches;
      state.repositoryName = repo.name;
      state.repositoryPath = repo.path;

      // Auto-select head branch
      const headBranch = repo.branches.find(b => b.isHead);
      if (headBranch) {
        await selectBranch(headBranch.name);
      }
    } catch (error) {
      notifications.error(`Failed to load repository: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      state.isLoading = false;
    }
  }

  async function selectBranch(branchName: string): Promise<void> {
    state.isLoading = true;
    state.selectedBranch = branchName;
    state.selectedCommitHashes = [];
    state.fileChanges = [];
    state.currentFileDiff = null;
    state.selectedFileId = null;

    try {
      const result = await api.getCommits(branchName);
      state.commits = result.commits;
    } catch (error) {
      notifications.error(`Failed to load commits: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      state.isLoading = false;
    }
  }

  async function selectCommits(commitHashes: string[]): Promise<void> {
    if (!state.selectedBranch || commitHashes.length === 0) return;

    state.isLoading = true;
    state.selectedCommitHashes = commitHashes;
    state.currentFileDiff = null;
    state.selectedFileId = null;

    try {
      const result = await api.computeDiff(state.selectedBranch, commitHashes);
      state.fileChanges = result.files;

      if (result.files.length > 0) {
        notifications.success(`Found ${result.files.length} changed files`);
      } else {
        notifications.info('No changes found in selected commits');
      }
    } catch (error) {
      notifications.error(`Failed to compute diff: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      state.isLoading = false;
    }
  }

  async function selectFile(fileId: string): Promise<void> {
    state.isLoading = true;
    state.selectedFileId = fileId;

    try {
      const fileDiff = await api.getFileDiff(fileId);
      state.currentFileDiff = fileDiff;
    } catch (error) {
      notifications.error(`Failed to load file diff: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      state.isLoading = false;
    }
  }

  async function loadBlame(fileId: string, side: 'original' | 'modified'): Promise<void> {
    try {
      const result = await api.getFileBlame(fileId, side);
      state.blameLines = result.lines;
    } catch (error) {
      // Blame might fail for new files, etc.
      state.blameLines = [];
    }
  }

  function clearSelection(): void {
    state.selectedCommitHashes = [];
    state.fileChanges = [];
    state.currentFileDiff = null;
    state.selectedFileId = null;
    state.blameLines = [];
  }

  return {
    get state() { return state; },
    loadRepository,
    selectBranch,
    selectCommits,
    selectFile,
    loadBlame,
    clearSelection
  };
}

export const gitStore = createGitStore();

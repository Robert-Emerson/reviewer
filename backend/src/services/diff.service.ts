import { diffLines, Change } from 'diff';
import { createHighlighter, Highlighter } from 'shiki';
import { v4 as uuid } from 'uuid';
import type { FileChange, FileStatus, FileDiff, DiffHunk, LineDiff, LineType } from '../models/index.js';
import { GitService } from './git.service.js';
import { getState, setFileChanges } from '../state.js';
import { Errors } from '../middleware/error.js';

// Cached highlighter instance
let highlighter: Highlighter | null = null;

async function getHighlighter(): Promise<Highlighter> {
  if (!highlighter) {
    highlighter = await createHighlighter({
      themes: ['github-dark'],
      langs: [
        'javascript', 'typescript', 'json', 'html', 'css', 'markdown',
        'python', 'rust', 'go', 'java', 'c', 'cpp', 'csharp',
        'ruby', 'php', 'swift', 'kotlin', 'scala', 'shell', 'bash',
        'yaml', 'toml', 'sql', 'graphql', 'dockerfile', 'svelte', 'vue'
      ]
    });
  }
  return highlighter;
}

function getLanguageFromPath(filePath: string): string {
  const ext = filePath.split('.').pop()?.toLowerCase() || '';
  const extensionMap: Record<string, string> = {
    'js': 'javascript',
    'mjs': 'javascript',
    'cjs': 'javascript',
    'jsx': 'javascript',
    'ts': 'typescript',
    'tsx': 'typescript',
    'json': 'json',
    'html': 'html',
    'htm': 'html',
    'css': 'css',
    'scss': 'css',
    'sass': 'css',
    'less': 'css',
    'md': 'markdown',
    'py': 'python',
    'rs': 'rust',
    'go': 'go',
    'java': 'java',
    'c': 'c',
    'h': 'c',
    'cpp': 'cpp',
    'cc': 'cpp',
    'cxx': 'cpp',
    'hpp': 'cpp',
    'cs': 'csharp',
    'rb': 'ruby',
    'php': 'php',
    'swift': 'swift',
    'kt': 'kotlin',
    'scala': 'scala',
    'sh': 'shell',
    'bash': 'bash',
    'zsh': 'shell',
    'yml': 'yaml',
    'yaml': 'yaml',
    'toml': 'toml',
    'sql': 'sql',
    'graphql': 'graphql',
    'gql': 'graphql',
    'dockerfile': 'dockerfile',
    'svelte': 'svelte',
    'vue': 'vue'
  };
  return extensionMap[ext] || 'text';
}

// Check if a file is binary based on common extensions
function isBinaryFile(filePath: string): boolean {
  const ext = filePath.split('.').pop()?.toLowerCase() || '';
  const binaryExtensions = [
    'png', 'jpg', 'jpeg', 'gif', 'bmp', 'ico', 'webp', 'svg',
    'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx',
    'zip', 'tar', 'gz', 'rar', '7z',
    'exe', 'dll', 'so', 'dylib',
    'woff', 'woff2', 'ttf', 'eot', 'otf',
    'mp3', 'mp4', 'wav', 'avi', 'mov', 'mkv',
    'db', 'sqlite', 'sqlite3'
  ];
  return binaryExtensions.includes(ext);
}

export class DiffService {
  private gitService: GitService;

  constructor(gitService: GitService) {
    this.gitService = gitService;
  }

  /**
   * Sort files by development timeline:
   * 1. Primary: firstCommitTime (ascending - earliest first)
   * 2. Secondary: changeMagnitude (descending - largest relative change first)
   */
  sortFilesByTimeline(files: FileChange[]): FileChange[] {
    return [...files].sort((a, b) => {
      // Primary sort: by first commit time (ascending)
      const timeA = new Date(a.firstCommitTime).getTime();
      const timeB = new Date(b.firstCommitTime).getTime();
      if (timeA !== timeB) {
        return timeA - timeB;
      }
      // Secondary sort: by change magnitude (descending)
      return b.changeMagnitude - a.changeMagnitude;
    });
  }

  /**
   * Calculate change magnitude as ratio of changed lines to original file size
   * For new files, this is 1.0 (100%)
   */
  calculateChangeMagnitude(originalLineCount: number, linesAdded: number, linesDeleted: number): number {
    if (originalLineCount === 0) {
      return 1.0; // New file = 100% change
    }
    const totalChanges = linesAdded + linesDeleted;
    const magnitude = totalChanges / originalLineCount;
    return Math.min(1.0, magnitude); // Cap at 1.0
  }

  /**
   * Compute diff for selected commits and return sorted file changes
   */
  async computeDiff(branch: string, commitHashes: string[]): Promise<{
    baseCommit: string;
    targetCommit: string;
    files: FileChange[];
  }> {
    if (commitHashes.length === 0) {
      throw Errors.validationError('At least one commit must be selected');
    }

    // Get commits to determine base and target
    const { commits } = await this.gitService.getCommits(branch, 1000, 0);
    const selectedCommits = commits.filter(c => commitHashes.includes(c.hash));

    if (selectedCommits.length === 0) {
      throw Errors.validationError('No valid commits found');
    }

    // Sort by timestamp to find earliest and latest
    selectedCommits.sort((a, b) =>
      new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );

    const earliestCommit = selectedCommits[0];
    const latestCommit = selectedCommits[selectedCommits.length - 1];

    // Get the parent of the earliest commit as base
    const baseCommit = await this.gitService.getParentCommit(earliestCommit.hash);
    const targetCommit = latestCommit.hash;

    // Get list of changed files
    const changedPaths = baseCommit
      ? await this.gitService.getDiffStats(baseCommit, targetCommit)
      : await this.gitService.getDiffStats('--root', targetCommit);

    // Build FileChange objects with metadata
    const files: FileChange[] = [];

    for (const filePath of changedPaths) {
      if (!filePath) continue;

      const isBinary = isBinaryFile(filePath);

      // Get original and modified content
      const originalContent = baseCommit
        ? await this.gitService.getFileContent(baseCommit, filePath)
        : null;
      const modifiedContent = await this.gitService.getFileContent(targetCommit, filePath);

      // Determine file status
      let status: FileStatus = 'modified';
      if (originalContent === null && modifiedContent !== null) {
        status = 'added';
      } else if (originalContent !== null && modifiedContent === null) {
        status = 'deleted';
      }

      // Calculate line counts
      const originalLineCount = originalContent?.split('\n').length || 0;
      const modifiedLineCount = modifiedContent?.split('\n').length || 0;

      // Calculate lines added/deleted using diff
      let linesAdded = 0;
      let linesDeleted = 0;

      if (!isBinary && originalContent !== null && modifiedContent !== null) {
        const changes = diffLines(originalContent || '', modifiedContent || '');
        for (const change of changes) {
          const lineCount = change.value.split('\n').filter(Boolean).length;
          if (change.added) linesAdded += lineCount;
          if (change.removed) linesDeleted += lineCount;
        }
      } else if (status === 'added') {
        linesAdded = modifiedLineCount;
      } else if (status === 'deleted') {
        linesDeleted = originalLineCount;
      }

      // Find which commit first modified this file
      let firstCommitHash = earliestCommit.hash;
      let firstCommitTime = earliestCommit.timestamp;

      for (const commit of selectedCommits) {
        const commitFiles = await this.gitService.getDiffStats(
          (await this.gitService.getParentCommit(commit.hash)) || '--root',
          commit.hash
        );
        if (commitFiles.includes(filePath)) {
          firstCommitHash = commit.hash;
          firstCommitTime = commit.timestamp;
          break;
        }
      }

      const changeMagnitude = this.calculateChangeMagnitude(
        originalLineCount,
        linesAdded,
        linesDeleted
      );

      files.push({
        id: uuid(),
        path: filePath,
        status,
        firstCommitHash,
        firstCommitTime,
        changeMagnitude,
        originalLineCount,
        modifiedLineCount,
        linesAdded,
        linesDeleted,
        isBinary
      });
    }

    // Sort by development timeline
    const sortedFiles = this.sortFilesByTimeline(files);

    // Store in state
    setFileChanges(sortedFiles);
    const state = getState();
    state.baseCommit = baseCommit;
    state.targetCommit = targetCommit;
    state.currentBranch = branch;
    state.selectedCommits = commitHashes;

    return {
      baseCommit: baseCommit || 'initial',
      targetCommit,
      files: sortedFiles
    };
  }

  /**
   * Get detailed diff with syntax highlighting for a specific file
   */
  async getFileDiff(fileId: string): Promise<FileDiff> {
    const state = getState();
    const fileChange = state.fileChanges.get(fileId);

    if (!fileChange) {
      throw Errors.fileNotFound(fileId);
    }

    if (fileChange.isBinary) {
      return {
        fileId,
        path: fileChange.path,
        language: 'text',
        hunks: [],
        originalContent: '',
        modifiedContent: '',
        isBinary: true
      };
    }

    const baseCommit = state.baseCommit;
    const targetCommit = state.targetCommit;

    if (!targetCommit) {
      throw Errors.validationError('No diff computed yet');
    }

    // Get file contents
    const originalContent = baseCommit
      ? await this.gitService.getFileContent(baseCommit, fileChange.path)
      : '';
    const modifiedContent = await this.gitService.getFileContent(targetCommit, fileChange.path) || '';

    const language = getLanguageFromPath(fileChange.path);
    const hl = await getHighlighter();

    // Compute line-by-line diff
    const changes = diffLines(originalContent || '', modifiedContent);

    // Build hunks with context
    const hunks = this.buildHunks(changes, originalContent || '', modifiedContent, language, hl);

    return {
      fileId,
      path: fileChange.path,
      language,
      hunks,
      originalContent: originalContent || '',
      modifiedContent,
      isBinary: false
    };
  }

  private buildHunks(
    changes: Change[],
    originalContent: string,
    modifiedContent: string,
    language: string,
    hl: Highlighter
  ): DiffHunk[] {
    const contextLines = 10; // Lines of context around changes
    const hunks: DiffHunk[] = [];
    const lines: LineDiff[] = [];

    let originalLineNum = 1;
    let modifiedLineNum = 1;

    for (const change of changes) {
      const changeLines = change.value.split('\n');
      // Remove trailing empty line from split
      if (changeLines[changeLines.length - 1] === '') {
        changeLines.pop();
      }

      for (const line of changeLines) {
        let type: LineType = 'unchanged';
        let origNum: number | null = null;
        let modNum: number | null = null;

        if (change.added) {
          type = 'added';
          modNum = modifiedLineNum++;
        } else if (change.removed) {
          type = 'deleted';
          origNum = originalLineNum++;
        } else {
          type = 'unchanged';
          origNum = originalLineNum++;
          modNum = modifiedLineNum++;
        }

        // Syntax highlight the line
        let highlightedContent = line;
        try {
          const highlighted = hl.codeToHtml(line, { lang: language, theme: 'github-dark' });
          // Extract just the content inside the code tag
          const match = highlighted.match(/<code[^>]*>([\s\S]*?)<\/code>/);
          highlightedContent = match ? match[1] : line;
        } catch {
          // If highlighting fails, use plain text
          highlightedContent = this.escapeHtml(line);
        }

        lines.push({
          type,
          originalLineNumber: origNum,
          modifiedLineNumber: modNum,
          content: line,
          highlightedContent
        });
      }
    }

    // Group lines into hunks with context collapse
    // For now, return a single hunk with all lines
    // Context collapsing will be handled in the frontend
    if (lines.length > 0) {
      hunks.push({
        originalStart: 1,
        originalCount: originalContent.split('\n').length,
        modifiedStart: 1,
        modifiedCount: modifiedContent.split('\n').length,
        lines
      });
    }

    return hunks;
  }

  private escapeHtml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
}

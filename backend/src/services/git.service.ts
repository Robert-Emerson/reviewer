import simpleGit, { SimpleGit, LogResult } from 'simple-git';
import type { Branch, Commit, BlameLine } from '../models/index.js';
import { Errors } from '../middleware/error.js';
import { existsSync } from 'fs';

export class GitService {
  private git: SimpleGit | null = null;
  private repoPath: string;
  private pathExists: boolean;

  constructor(repoPath: string) {
    this.repoPath = repoPath;
    this.pathExists = existsSync(repoPath);
    if (this.pathExists) {
      this.git = simpleGit(repoPath);
    }
  }

  async isValidRepo(): Promise<boolean> {
    if (!this.pathExists || !this.git) {
      return false;
    }
    try {
      const isRepo = await this.git.checkIsRepo();
      return isRepo;
    } catch {
      return false;
    }
  }

  async validateRepo(): Promise<void> {
    const isValid = await this.isValidRepo();
    if (!isValid || !this.git) {
      throw Errors.notGitRepository(this.repoPath);
    }
  }

  private getGit(): SimpleGit {
    if (!this.git) {
      throw Errors.notGitRepository(this.repoPath);
    }
    return this.git;
  }

  async getBranches(): Promise<Branch[]> {
    await this.validateRepo();

    const branchSummary = await this.getGit().branch(['-a', '-v']);
    const currentBranch = branchSummary.current;
    const branches: Branch[] = [];

    for (const [name, data] of Object.entries(branchSummary.branches)) {
      // Skip remote tracking branches that have local equivalents
      if (name.startsWith('remotes/') && !name.includes('HEAD')) {
        const localName = name.replace(/^remotes\/[^/]+\//, '');
        if (branchSummary.branches[localName]) {
          continue;
        }
      }

      // Get commit count for this branch
      let commitCount = 0;
      try {
        const log = await this.getGit().log([name, '--oneline']);
        commitCount = log.total;
      } catch {
        // Branch might not have any commits
        commitCount = 0;
      }

      branches.push({
        name: name.replace(/^remotes\/[^/]+\//, ''),
        isHead: name === currentBranch,
        commitCount
      });
    }

    // Remove duplicates by name and prefer local branches
    const uniqueBranches = new Map<string, Branch>();
    for (const branch of branches) {
      const existing = uniqueBranches.get(branch.name);
      if (!existing || branch.isHead) {
        uniqueBranches.set(branch.name, branch);
      }
    }

    return Array.from(uniqueBranches.values())
      .sort((a, b) => {
        // HEAD branch first
        if (a.isHead) return -1;
        if (b.isHead) return 1;
        // Then alphabetically
        return a.name.localeCompare(b.name);
      });
  }

  async getCommits(branch: string, limit: number = 100, offset: number = 0): Promise<{
    commits: Commit[];
    total: number;
    hasMore: boolean;
  }> {
    await this.validateRepo();

    try {
      // Get total count first
      const totalLog = await this.getGit().log([branch, '--oneline']);
      const total = totalLog.total;

      // Get paginated commits
      const options = [branch, `--skip=${offset}`, `-n`, `${limit}`];
      const log: LogResult = await this.getGit().log(options);

      const commits: Commit[] = log.all.map(entry => ({
        hash: entry.hash,
        shortHash: entry.hash.substring(0, 7),
        message: entry.body ? `${entry.message}\n\n${entry.body}` : entry.message,
        summary: entry.message,
        author: entry.author_name,
        authorEmail: entry.author_email,
        timestamp: new Date(entry.date).toISOString(),
        parentHashes: [] // Will be populated if needed
      }));

      return {
        commits,
        total,
        hasMore: offset + limit < total
      };
    } catch (error) {
      throw Errors.branchNotFound(branch);
    }
  }

  async getCommit(hash: string): Promise<Commit> {
    await this.validateRepo();

    try {
      const log = await this.getGit().log(['-1', hash]);
      if (log.all.length === 0) {
        throw Errors.commitNotFound(hash);
      }

      const entry = log.all[0];
      return {
        hash: entry.hash,
        shortHash: entry.hash.substring(0, 7),
        message: entry.body ? `${entry.message}\n\n${entry.body}` : entry.message,
        summary: entry.message,
        author: entry.author_name,
        authorEmail: entry.author_email,
        timestamp: new Date(entry.date).toISOString(),
        parentHashes: [] // Can be populated via separate call if needed
      };
    } catch (error) {
      if (error instanceof Error && error.message.includes('Commit not found')) {
        throw error;
      }
      throw Errors.commitNotFound(hash);
    }
  }

  async getFileContent(commitHash: string, filePath: string): Promise<string | null> {
    try {
      const content = await this.getGit().show([`${commitHash}:${filePath}`]);
      return content;
    } catch {
      return null; // File doesn't exist at this commit
    }
  }

  async getBlame(filePath: string, commitHash: string): Promise<BlameLine[]> {
    await this.validateRepo();

    try {
      // Run git blame with porcelain format for easier parsing
      const result = await this.getGit().raw([
        'blame',
        '--porcelain',
        commitHash,
        '--',
        filePath
      ]);

      return this.parseBlameOutput(result);
    } catch (error) {
      // File might not exist or be binary
      return [];
    }
  }

  private parseBlameOutput(output: string): BlameLine[] {
    const lines = output.split('\n');
    const blameLines: BlameLine[] = [];
    let currentCommit: Partial<BlameLine> = {};
    let lineNumber = 0;

    for (const line of lines) {
      if (line.match(/^[0-9a-f]{40}/)) {
        // This is a commit hash line
        const parts = line.split(' ');
        currentCommit.commitHash = parts[0];
        lineNumber = parseInt(parts[2], 10);
      } else if (line.startsWith('author ')) {
        currentCommit.author = line.substring(7);
      } else if (line.startsWith('author-time ')) {
        const timestamp = parseInt(line.substring(12), 10);
        currentCommit.timestamp = new Date(timestamp * 1000).toISOString();
      } else if (line.startsWith('summary ')) {
        currentCommit.commitSummary = line.substring(8);
      } else if (line.startsWith('\t')) {
        // This is the actual line content, record the blame entry
        if (currentCommit.commitHash) {
          blameLines.push({
            lineNumber,
            commitHash: currentCommit.commitHash,
            commitSummary: currentCommit.commitSummary || '',
            author: currentCommit.author || '',
            timestamp: currentCommit.timestamp || ''
          });
        }
      }
    }

    return blameLines;
  }

  async getDiffStats(baseCommit: string, targetCommit: string): Promise<string[]> {
    try {
      const result = await this.getGit().diff([
        '--name-only',
        baseCommit,
        targetCommit
      ]);
      return result.trim().split('\n').filter(Boolean);
    } catch {
      return [];
    }
  }

  async getRawDiff(baseCommit: string, targetCommit: string, filePath?: string): Promise<string> {
    const args = [baseCommit, targetCommit];
    if (filePath) {
      args.push('--', filePath);
    }
    return this.getGit().diff(args);
  }

  async getParentCommit(commitHash: string): Promise<string | null> {
    try {
      const result = await this.getGit().raw(['rev-parse', `${commitHash}^`]);
      return result.trim();
    } catch {
      return null; // Initial commit has no parent
    }
  }

  getRepoPath(): string {
    return this.repoPath;
  }
}

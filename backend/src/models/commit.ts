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

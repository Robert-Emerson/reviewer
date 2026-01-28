import { resolve, basename } from 'path';

export interface CliOptions {
  repositoryPath: string;
  port: number;
  host: string;
  openBrowser: boolean;
}

export function parseCliArgs(args: string[]): CliOptions {
  const repoArg = args[0];

  // Get repository path from argument or current working directory
  const repositoryPath = repoArg
    ? resolve(repoArg)
    : process.cwd();

  // Environment variables with defaults
  const port = parseInt(process.env.PORT || '3000', 10);
  const host = process.env.HOST || 'localhost';
  const openBrowser = process.env.OPEN_BROWSER !== 'false';

  return {
    repositoryPath,
    port,
    host,
    openBrowser
  };
}

export function getRepositoryName(path: string): string {
  return basename(path);
}

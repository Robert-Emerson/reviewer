import { Elysia } from 'elysia';
import { cors } from '@elysiajs/cors';
import { staticPlugin } from '@elysiajs/static';
import { parseCliArgs, getRepositoryName } from './cli.js';
import { initState, getState } from './state.js';
import { errorHandler } from './middleware/error.js';
import { createApiRoutes } from './api/index.js';
import { GitService } from './services/git.service.js';
import { DiffService } from './services/diff.service.js';
import { CommentService } from './services/comment.service.js';

async function main() {
  // Parse CLI arguments
  const args = process.argv.slice(2);
  const options = parseCliArgs(args);

  // Initialize state with repository path
  initState(options.repositoryPath);

  // Validate git repository
  const gitService = new GitService(options.repositoryPath);
  const isValidRepo = await gitService.isValidRepo();

  if (!isValidRepo) {
    console.error(`Error: Not a git repository: ${options.repositoryPath}`);
    process.exit(1);
  }

  const repoName = getRepositoryName(options.repositoryPath);
  console.log(`Reviewing repository: ${repoName}`);
  console.log(`Path: ${options.repositoryPath}`);

  // Create services
  const diffService = new DiffService(gitService);
  const commentService = new CommentService();

  // Create Elysia app
  const app = new Elysia()
    .use(errorHandler())
    .use(cors({
      origin: ['http://localhost:5173', 'http://localhost:3000'],
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization']
    }))
    .use(createApiRoutes(gitService, diffService, commentService))
    .get('/', () => ({
      name: 'Git Commit Reviewer API',
      version: '1.0.0',
      repository: repoName,
      path: options.repositoryPath
    }));

  // In production, serve static frontend files
  if (process.env.NODE_ENV === 'production') {
    app.use(staticPlugin({
      assets: '../frontend/dist',
      prefix: '/'
    }));
  }

  // Start server
  app.listen({
    port: options.port,
    hostname: options.host
  });

  const url = `http://${options.host}:${options.port}`;
  console.log(`\nServer running at ${url}`);
  console.log(`API available at ${url}/api`);

  // Open browser if enabled
  if (options.openBrowser) {
    const frontendUrl = process.env.NODE_ENV === 'production'
      ? url
      : 'http://localhost:5173';

    // Use platform-specific open command
    const { exec } = await import('child_process');
    const platform = process.platform;
    const command = platform === 'darwin'
      ? `open ${frontendUrl}`
      : platform === 'win32'
        ? `start ${frontendUrl}`
        : `xdg-open ${frontendUrl}`;

    exec(command, (error) => {
      if (error) {
        console.log(`Open ${frontendUrl} in your browser`);
      }
    });
  }
}

main().catch(console.error);

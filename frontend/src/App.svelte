<script lang="ts">
  import { onMount } from 'svelte';
  import { notifications } from './lib/stores/notifications.js';
  import { gitStore } from './lib/stores/git.js';
  import TopToolbar from './lib/components/TopToolbar.svelte';
  import FileList from './lib/components/FileList.svelte';
  import DiffView from './lib/components/DiffView.svelte';
  import CommitPanel from './lib/components/CommitPanel.svelte';

  let selectedLine = $state<{ lineNumber: number; side: 'original' | 'modified' } | null>(null);

  const state = $derived(gitStore.state);
  const notificationList = $derived(notifications.list);

  onMount(async () => {
    await gitStore.loadRepository();
  });

  async function handleBranchSelect(branchName: string) {
    await gitStore.selectBranch(branchName);
  }

  async function handleCommitsSelect(hashes: string[]) {
    await gitStore.selectCommits(hashes);
  }

  async function handleFileSelect(fileId: string) {
    selectedLine = null;
    await gitStore.selectFile(fileId);
  }

  async function handleLineClick(lineNumber: number, side: 'original' | 'modified') {
    selectedLine = { lineNumber, side };

    // Load blame for the selected file and side
    if (state.selectedFileId) {
      await gitStore.loadBlame(state.selectedFileId, side);
    }
  }
</script>

<div class="app-container">
  <!-- Top Toolbar -->
  <TopToolbar
    repositoryName={state.repositoryName}
    branches={state.branches}
    commits={state.commits}
    selectedBranch={state.selectedBranch}
    selectedCommitHashes={state.selectedCommitHashes}
    isLoading={state.isLoading}
    onBranchSelect={handleBranchSelect}
    onCommitsSelect={handleCommitsSelect}
  />

  <!-- Main Content Area -->
  <main class="main-content">
    <!-- Left Panel: File List -->
    <aside class="panel file-list-panel">
      <div class="panel-header">
        <h2>Changed Files</h2>
      </div>
      <div class="panel-content scrollable">
        <FileList
          files={state.fileChanges}
          selectedFileId={state.selectedFileId}
          onSelect={handleFileSelect}
        />
      </div>
    </aside>

    <!-- Center Panel: Diff View -->
    <section class="panel diff-panel">
      <DiffView
        fileDiff={state.currentFileDiff}
        {selectedLine}
        onLineClick={handleLineClick}
      />
    </section>

    <!-- Right Panel: Commit Info -->
    <aside class="panel info-panel">
      <div class="panel-header">
        <h2>Commit Info</h2>
      </div>
      <div class="panel-content scrollable">
        <CommitPanel
          blameLines={state.blameLines}
          commits={state.commits}
          selectedLineNumber={selectedLine?.lineNumber ?? null}
        />
      </div>
    </aside>
  </main>

  <!-- Bottom: Notification Area -->
  <footer class="notification-area">
    {#each notificationList as notification (notification.id)}
      <div class="notification notification-{notification.type}">
        {notification.message}
        <button class="notification-dismiss" onclick={() => notifications.dismiss(notification.id)}>×</button>
      </div>
    {/each}
  </footer>
</div>

<style>
  .app-container {
    height: 100%;
    display: flex;
    flex-direction: column;
    position: relative;
  }

  .main-content {
    flex: 1;
    display: flex;
    min-height: 0;
  }

  .panel {
    display: flex;
    flex-direction: column;
    border-right: 1px solid var(--color-border);
  }

  .panel:last-child {
    border-right: none;
  }

  .panel-header {
    padding: 8px 12px;
    background-color: var(--color-bg-tertiary);
    border-bottom: 1px solid var(--color-border);
    flex-shrink: 0;
  }

  .panel-header h2 {
    font-size: 13px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    color: var(--color-text-secondary);
    margin: 0;
  }

  .panel-content {
    flex: 1;
    padding: var(--panel-padding);
    min-height: 0;
  }

  .file-list-panel {
    width: 280px;
    flex-shrink: 0;
  }

  .diff-panel {
    flex: 1;
    min-width: 0;
  }

  .info-panel {
    width: 300px;
    flex-shrink: 0;
  }

  .notification-area {
    padding: 8px 16px;
    background-color: var(--color-bg-secondary);
    border-top: 1px solid var(--color-border);
    min-height: 40px;
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    flex-shrink: 0;
  }

  .notification {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 12px;
    border-radius: var(--border-radius);
    font-size: 13px;
  }

  .notification-info {
    background-color: rgba(86, 156, 214, 0.2);
    border: 1px solid var(--color-primary);
  }

  .notification-success {
    background-color: rgba(78, 201, 176, 0.2);
    border: 1px solid var(--color-success);
  }

  .notification-warning {
    background-color: rgba(220, 220, 170, 0.2);
    border: 1px solid var(--color-warning);
  }

  .notification-error {
    background-color: rgba(241, 76, 76, 0.2);
    border: 1px solid var(--color-error);
  }

  .notification-dismiss {
    background: none;
    border: none;
    color: var(--color-text-secondary);
    cursor: pointer;
    padding: 0 4px;
    font-size: 16px;
    line-height: 1;
  }

  .notification-dismiss:hover {
    color: var(--color-text);
  }
</style>

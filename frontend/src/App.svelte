<script lang="ts">
  import { onMount } from 'svelte';
  import { notifications } from './lib/stores/notifications.js';

  // Placeholder components - will be created in Phase 3+
  let repositoryInfo = $state<{ name: string; path: string } | null>(null);
  let loading = $state(true);
  let error = $state<string | null>(null);

  onMount(async () => {
    try {
      const response = await fetch('/api/health');
      if (response.ok) {
        loading = false;
      } else {
        error = 'Failed to connect to API';
      }
    } catch (e) {
      error = 'Failed to connect to API server';
    }
    loading = false;
  });

  const notificationList = $derived(notifications.list);
</script>

<div class="app-container">
  <!-- Top Toolbar -->
  <header class="toolbar">
    <div class="toolbar-left">
      <h1 class="app-title">Git Commit Reviewer</h1>
      <!-- Branch and Commit selectors will go here -->
    </div>
    <div class="toolbar-right">
      <!-- Export/Import buttons will go here -->
    </div>
  </header>

  <!-- Main Content Area -->
  <main class="main-content">
    <!-- Left Panel: File List -->
    <aside class="panel file-list-panel">
      <div class="panel-header">
        <h2>Changed Files</h2>
      </div>
      <div class="panel-content scrollable">
        {#if loading}
          <p class="placeholder">Loading...</p>
        {:else if error}
          <p class="placeholder error">{error}</p>
        {:else}
          <p class="placeholder">Select a branch and commits to view changed files</p>
        {/if}
      </div>
    </aside>

    <!-- Center Panel: Diff View -->
    <section class="panel diff-panel">
      <div class="panel-header">
        <h2>Diff View</h2>
      </div>
      <div class="panel-content scrollable">
        <p class="placeholder">Select a file to view its diff</p>
      </div>
    </section>

    <!-- Right Panel: Commit Info / Comments -->
    <aside class="panel info-panel">
      <div class="panel-header">
        <h2>Commit Info</h2>
      </div>
      <div class="panel-content scrollable">
        <p class="placeholder">Select a line to see commit information</p>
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
  }

  .toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 16px;
    background-color: var(--color-bg-secondary);
    border-bottom: 1px solid var(--color-border);
    flex-shrink: 0;
  }

  .toolbar-left {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .toolbar-right {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .app-title {
    font-size: 16px;
    font-weight: 600;
    color: var(--color-text);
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

  .placeholder {
    color: var(--color-text-secondary);
    font-style: italic;
    text-align: center;
    padding: 20px;
  }

  .placeholder.error {
    color: var(--color-error);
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

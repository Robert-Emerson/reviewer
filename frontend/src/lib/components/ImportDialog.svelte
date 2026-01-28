<script lang="ts">
  import * as api from '../services/api.js';
  import { notifications } from '../stores/notifications.js';
  import { commentStore } from '../stores/comments.js';

  interface Props {
    onClose: () => void;
  }

  let { onClose }: Props = $props();

  let fileInput = $state<HTMLInputElement | null>(null);
  let selectedFile = $state<File | null>(null);
  let isImporting = $state(false);
  let error = $state<string | null>(null);

  function handleFileSelect(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      selectedFile = input.files[0];
      error = null;

      // Validate file type
      if (!selectedFile.name.endsWith('.json')) {
        error = 'Please select a JSON file';
        selectedFile = null;
      }
    }
  }

  async function handleImport() {
    if (!selectedFile || isImporting) return;

    isImporting = true;
    error = null;

    try {
      // Read file content
      const content = await selectedFile.text();
      const data = JSON.parse(content);

      // Validate basic structure
      if (!data.version || !data.comments) {
        throw new Error('Invalid export file format');
      }

      const result = await api.importComments(data);

      if (result.imported > 0) {
        notifications.success(`Imported ${result.imported} comment${result.imported !== 1 ? 's' : ''}`);
        // Reload comments
        await commentStore.loadComments();
      }

      if (result.failed > 0) {
        const failedFiles = result.errors.map(e => e.filePath).join(', ');
        notifications.warning(`${result.failed} comment${result.failed !== 1 ? 's' : ''} failed to import: ${failedFiles}`);
      }

      if (result.imported > 0 || result.failed === 0) {
        onClose();
      }
    } catch (err) {
      if (err instanceof SyntaxError) {
        error = 'Invalid JSON file';
      } else {
        error = err instanceof Error ? err.message : 'Import failed';
      }
      notifications.error(`Import failed: ${error}`);
    } finally {
      isImporting = false;
    }
  }

  function handleDragOver(event: DragEvent) {
    event.preventDefault();
  }

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
      const file = event.dataTransfer.files[0];
      if (file.name.endsWith('.json')) {
        selectedFile = file;
        error = null;
      } else {
        error = 'Please drop a JSON file';
      }
    }
  }
</script>

<div class="import-dialog-overlay" onclick={onClose}>
  <div class="import-dialog" onclick={(e) => e.stopPropagation()}>
    <div class="dialog-header">
      <h3>Import Comments</h3>
      <button class="close-btn" onclick={onClose}>×</button>
    </div>

    <div class="dialog-content">
      <div
        class="drop-zone"
        class:has-file={selectedFile !== null}
        ondragover={handleDragOver}
        ondrop={handleDrop}
        onclick={() => fileInput?.click()}
      >
        <input
          type="file"
          accept=".json"
          bind:this={fileInput}
          onchange={handleFileSelect}
          style="display: none;"
        />

        {#if selectedFile}
          <div class="file-info">
            <span class="file-icon">📄</span>
            <span class="file-name">{selectedFile.name}</span>
            <button
              class="remove-file"
              onclick={(e) => { e.stopPropagation(); selectedFile = null; }}
            >
              ×
            </button>
          </div>
        {:else}
          <p class="drop-text">
            Drop a JSON file here or click to browse
          </p>
        {/if}
      </div>

      {#if error}
        <p class="error-message">{error}</p>
      {/if}

      <p class="help-text">
        Import a previously exported review comments file.
        Comments for files not in the current diff will be skipped.
      </p>
    </div>

    <div class="dialog-actions">
      <button class="btn-cancel" onclick={onClose} disabled={isImporting}>
        Cancel
      </button>
      <button
        class="btn-import"
        onclick={handleImport}
        disabled={!selectedFile || isImporting}
      >
        {isImporting ? 'Importing...' : 'Import'}
      </button>
    </div>
  </div>
</div>

<style>
  .import-dialog-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
  }

  .import-dialog {
    background-color: var(--color-bg-secondary);
    border: 1px solid var(--color-border);
    border-radius: var(--border-radius);
    width: 100%;
    max-width: 500px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
  }

  .dialog-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px;
    border-bottom: 1px solid var(--color-border);
  }

  .dialog-header h3 {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
  }

  .close-btn {
    background: none;
    border: none;
    font-size: 20px;
    color: var(--color-text-secondary);
    cursor: pointer;
    padding: 0;
    line-height: 1;
  }

  .close-btn:hover {
    color: var(--color-text);
  }

  .dialog-content {
    padding: 16px;
  }

  .drop-zone {
    border: 2px dashed var(--color-border);
    border-radius: var(--border-radius);
    padding: 32px;
    text-align: center;
    cursor: pointer;
    transition: border-color 0.2s, background-color 0.2s;
  }

  .drop-zone:hover {
    border-color: var(--color-primary);
    background-color: rgba(86, 156, 214, 0.1);
  }

  .drop-zone.has-file {
    border-style: solid;
    border-color: var(--color-success);
    background-color: rgba(78, 201, 176, 0.1);
  }

  .drop-text {
    color: var(--color-text-secondary);
    margin: 0;
  }

  .file-info {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }

  .file-icon {
    font-size: 24px;
  }

  .file-name {
    font-family: var(--font-mono);
    font-size: 13px;
  }

  .remove-file {
    background: none;
    border: none;
    color: var(--color-text-secondary);
    cursor: pointer;
    font-size: 18px;
    padding: 0 4px;
  }

  .remove-file:hover {
    color: var(--color-error);
  }

  .error-message {
    color: var(--color-error);
    font-size: 13px;
    margin: 12px 0 0 0;
  }

  .help-text {
    color: var(--color-text-secondary);
    font-size: 12px;
    margin: 12px 0 0 0;
  }

  .dialog-actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    padding: 16px;
    border-top: 1px solid var(--color-border);
  }

  .btn-import {
    background-color: var(--color-primary);
    border-color: var(--color-primary);
    color: white;
  }

  .btn-import:hover:not(:disabled) {
    filter: brightness(1.1);
  }

  .btn-import:disabled {
    opacity: 0.5;
  }
</style>

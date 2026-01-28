<script lang="ts">
  import type { Commit } from '../../../../../backend/src/models/index.js';

  interface Props {
    commits: Commit[];
    selectedHashes: string[];
    onSelect: (hashes: string[]) => void;
    disabled?: boolean;
  }

  let { commits, selectedHashes, onSelect, disabled = false }: Props = $props();

  let selectionMode = $state<'all' | 'range' | 'custom'>('all');
  let rangeStart = $state<string>('');
  let rangeEnd = $state<string>('');

  function selectAll() {
    selectionMode = 'all';
    onSelect(commits.map(c => c.hash));
  }

  function handleRangeChange() {
    selectionMode = 'range';
    if (rangeStart && rangeEnd) {
      const startIdx = commits.findIndex(c => c.hash === rangeStart);
      const endIdx = commits.findIndex(c => c.hash === rangeEnd);
      if (startIdx !== -1 && endIdx !== -1) {
        const [from, to] = startIdx < endIdx ? [startIdx, endIdx] : [endIdx, startIdx];
        const selected = commits.slice(from, to + 1).map(c => c.hash);
        onSelect(selected);
      }
    }
  }

  function toggleCommit(hash: string) {
    selectionMode = 'custom';
    const current = new Set(selectedHashes);
    if (current.has(hash)) {
      current.delete(hash);
    } else {
      current.add(hash);
    }
    onSelect(Array.from(current));
  }

  function formatDate(timestamp: string): string {
    const date = new Date(timestamp);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
</script>

<div class="commit-selector">
  <div class="selector-header">
    <span class="label">Commits:</span>
    <button
      class="select-all-btn"
      class:active={selectionMode === 'all'}
      onclick={selectAll}
      {disabled}
    >
      Select All
    </button>
    <span class="selection-count">
      {selectedHashes.length} / {commits.length} selected
    </span>
  </div>

  <div class="commit-list scrollable">
    {#each commits as commit}
      <div
        class="commit-item"
        class:selected={selectedHashes.includes(commit.hash)}
        onclick={() => !disabled && toggleCommit(commit.hash)}
      >
        <input
          type="checkbox"
          checked={selectedHashes.includes(commit.hash)}
          {disabled}
          onclick={(e) => e.stopPropagation()}
          onchange={() => toggleCommit(commit.hash)}
        />
        <div class="commit-info">
          <span class="commit-hash">{commit.shortHash}</span>
          <span class="commit-summary">{commit.summary}</span>
        </div>
        <div class="commit-meta">
          <span class="commit-author">{commit.author}</span>
          <span class="commit-date">{formatDate(commit.timestamp)}</span>
        </div>
      </div>
    {/each}
  </div>
</div>

<style>
  .commit-selector {
    display: flex;
    flex-direction: column;
    gap: 8px;
    max-height: 300px;
  }

  .selector-header {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 4px 0;
  }

  .label {
    font-size: 13px;
    color: var(--color-text-secondary);
  }

  .select-all-btn {
    padding: 4px 8px;
    font-size: 12px;
  }

  .select-all-btn.active {
    background-color: var(--color-primary);
    border-color: var(--color-primary);
  }

  .selection-count {
    font-size: 12px;
    color: var(--color-text-secondary);
    margin-left: auto;
  }

  .commit-list {
    max-height: 200px;
    border: 1px solid var(--color-border);
    border-radius: var(--border-radius);
    background: var(--color-bg);
  }

  .commit-item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 8px;
    cursor: pointer;
    border-bottom: 1px solid var(--color-border);
  }

  .commit-item:last-child {
    border-bottom: none;
  }

  .commit-item:hover {
    background-color: var(--color-bg-secondary);
  }

  .commit-item.selected {
    background-color: rgba(86, 156, 214, 0.15);
  }

  .commit-info {
    display: flex;
    gap: 8px;
    flex: 1;
    min-width: 0;
  }

  .commit-hash {
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--color-primary);
    flex-shrink: 0;
  }

  .commit-summary {
    font-size: 13px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .commit-meta {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    font-size: 11px;
    color: var(--color-text-secondary);
    flex-shrink: 0;
  }

  input[type="checkbox"] {
    flex-shrink: 0;
  }
</style>

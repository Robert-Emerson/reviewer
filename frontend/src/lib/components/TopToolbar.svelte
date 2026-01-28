<script lang="ts">
  import type { Branch, Commit } from '../../../../../backend/src/models/index.js';
  import BranchSelector from './BranchSelector.svelte';
  import CommitSelector from './CommitSelector.svelte';
  import ExportButton from './ExportButton.svelte';

  interface Props {
    repositoryName: string;
    branches: Branch[];
    commits: Commit[];
    selectedBranch: string | null;
    selectedCommitHashes: string[];
    isLoading: boolean;
    hasComments: boolean;
    onBranchSelect: (branchName: string) => void;
    onCommitsSelect: (hashes: string[]) => void;
    onImportClick: () => void;
  }

  let {
    repositoryName,
    branches,
    commits,
    selectedBranch,
    selectedCommitHashes,
    isLoading,
    hasComments,
    onBranchSelect,
    onCommitsSelect,
    onImportClick
  }: Props = $props();

  let showCommitSelector = $state(false);
</script>

<div class="top-toolbar">
  <div class="toolbar-left">
    <h1 class="app-title">
      Git Commit Reviewer
      {#if repositoryName}
        <span class="repo-name">- {repositoryName}</span>
      {/if}
    </h1>
  </div>

  <div class="toolbar-center">
    <BranchSelector
      {branches}
      {selectedBranch}
      onSelect={onBranchSelect}
      disabled={isLoading}
    />

    {#if selectedBranch && commits.length > 0}
      <button
        class="commit-toggle"
        onclick={() => showCommitSelector = !showCommitSelector}
        disabled={isLoading}
      >
        {selectedCommitHashes.length} commits selected
        <span class="chevron">{showCommitSelector ? '▲' : '▼'}</span>
      </button>
    {/if}
  </div>

  <div class="toolbar-right">
    {#if isLoading}
      <span class="loading-indicator">Loading...</span>
    {/if}
    <button
      class="btn-import"
      onclick={onImportClick}
      disabled={isLoading || !selectedBranch}
      title="Import comments from JSON file"
    >
      Import
    </button>
    <ExportButton disabled={isLoading || !hasComments} />
  </div>
</div>

{#if showCommitSelector && commits.length > 0}
  <div class="commit-selector-dropdown">
    <CommitSelector
      {commits}
      selectedHashes={selectedCommitHashes}
      onSelect={(hashes) => {
        onCommitsSelect(hashes);
        showCommitSelector = false;
      }}
      disabled={isLoading}
    />
  </div>
{/if}

<style>
  .top-toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 16px;
    background-color: var(--color-bg-secondary);
    border-bottom: 1px solid var(--color-border);
  }

  .toolbar-left {
    display: flex;
    align-items: center;
  }

  .app-title {
    font-size: 16px;
    font-weight: 600;
    color: var(--color-text);
    margin: 0;
  }

  .repo-name {
    color: var(--color-primary);
    font-weight: 400;
  }

  .toolbar-center {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .toolbar-right {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .commit-toggle {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .chevron {
    font-size: 10px;
  }

  .loading-indicator {
    font-size: 13px;
    color: var(--color-text-secondary);
    animation: pulse 1.5s ease-in-out infinite;
  }

  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
  }

  .commit-selector-dropdown {
    position: absolute;
    top: 52px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 100;
    background-color: var(--color-bg-secondary);
    border: 1px solid var(--color-border);
    border-radius: var(--border-radius);
    padding: 12px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    min-width: 500px;
    max-width: 80vw;
  }
</style>

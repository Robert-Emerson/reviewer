<script lang="ts">
  import type { Branch } from '../../../../../backend/src/models/index.js';

  interface Props {
    branches: Branch[];
    selectedBranch: string | null;
    onSelect: (branchName: string) => void;
    disabled?: boolean;
  }

  let { branches, selectedBranch, onSelect, disabled = false }: Props = $props();

  function handleChange(event: Event) {
    const target = event.target as HTMLSelectElement;
    onSelect(target.value);
  }
</script>

<div class="branch-selector">
  <label for="branch-select">Branch:</label>
  <select
    id="branch-select"
    value={selectedBranch || ''}
    onchange={handleChange}
    {disabled}
  >
    <option value="" disabled>Select a branch</option>
    {#each branches as branch}
      <option value={branch.name}>
        {branch.name}
        {branch.isHead ? ' (HEAD)' : ''}
        ({branch.commitCount} commits)
      </option>
    {/each}
  </select>
</div>

<style>
  .branch-selector {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  label {
    font-size: 13px;
    color: var(--color-text-secondary);
  }

  select {
    min-width: 200px;
  }
</style>

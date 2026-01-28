<script lang="ts">
  import * as api from '../services/api.js';
  import { notifications } from '../stores/notifications.js';

  interface Props {
    disabled?: boolean;
  }

  let { disabled = false }: Props = $props();

  let isExporting = $state(false);

  async function handleExport() {
    if (isExporting || disabled) return;

    isExporting = true;
    try {
      const blob = await api.exportComments();

      // Create download link
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `review-comments-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      notifications.success('Comments exported successfully');
    } catch (error) {
      notifications.error(`Export failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      isExporting = false;
    }
  }
</script>

<button
  class="export-button"
  onclick={handleExport}
  disabled={disabled || isExporting}
  title="Export comments to JSON file"
>
  {isExporting ? 'Exporting...' : 'Export'}
</button>

<style>
  .export-button {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .export-button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
</style>

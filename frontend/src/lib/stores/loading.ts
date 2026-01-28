function createLoadingStore() {
  let loadingCount = $state(0);
  let operations = $state<Map<string, string>>(new Map());

  const isLoading = $derived(loadingCount > 0);
  const currentOperations = $derived(Array.from(operations.values()));

  function startLoading(operationId: string, description: string = 'Loading...'): void {
    loadingCount++;
    operations.set(operationId, description);
    operations = new Map(operations);
  }

  function stopLoading(operationId: string): void {
    if (operations.has(operationId)) {
      operations.delete(operationId);
      operations = new Map(operations);
      loadingCount = Math.max(0, loadingCount - 1);
    }
  }

  function clearAll(): void {
    loadingCount = 0;
    operations.clear();
    operations = new Map(operations);
  }

  return {
    get isLoading() { return isLoading; },
    get currentOperations() { return currentOperations; },
    startLoading,
    stopLoading,
    clearAll
  };
}

export const loadingStore = createLoadingStore();

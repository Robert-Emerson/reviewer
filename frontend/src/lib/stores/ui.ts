import type { CollapsedRegion } from '../models/collapsed-region.js';

export interface SelectedLineRange {
  fileId: string;
  side: 'original' | 'modified';
  startLine: number;
  endLine: number;
}

export interface UIState {
  collapsedRegions: Map<string, CollapsedRegion>;
  selectedLines: SelectedLineRange | null;
}

function createUIStore() {
  let collapsedRegions = $state<Map<string, CollapsedRegion>>(new Map());
  let selectedLines = $state<SelectedLineRange | null>(null);

  function initCollapsedRegion(region: CollapsedRegion): void {
    collapsedRegions.set(region.id, region);
    // Trigger reactivity
    collapsedRegions = new Map(collapsedRegions);
  }

  function getCollapsedRegion(id: string): CollapsedRegion | undefined {
    return collapsedRegions.get(id);
  }

  function updateCollapsedRegion(id: string, updates: Partial<CollapsedRegion>): void {
    const existing = collapsedRegions.get(id);
    if (existing) {
      collapsedRegions.set(id, { ...existing, ...updates });
      // Trigger reactivity
      collapsedRegions = new Map(collapsedRegions);
    }
  }

  function expandRegion(id: string): void {
    const region = collapsedRegions.get(id);
    if (!region) return;

    const newClickCount = region.clickCount + 1;
    const linesToReveal = newClickCount * 10;

    // Calculate new visible lines
    const newVisibleLinesAbove = Math.min(
      region.visibleLinesAbove + Math.floor(linesToReveal / 2),
      region.startLine - 1
    );
    const newVisibleLinesBelow = Math.min(
      region.visibleLinesBelow + Math.ceil(linesToReveal / 2),
      region.endLine - region.startLine
    );

    const newStartLine = region.startLine - newVisibleLinesAbove;
    const newEndLine = region.startLine + newVisibleLinesBelow;

    // Check if fully expanded
    const isFullyExpanded = newStartLine <= 1 && newEndLine >= region.endLine;

    if (isFullyExpanded) {
      // Remove the region entirely
      collapsedRegions.delete(id);
    } else {
      collapsedRegions.set(id, {
        ...region,
        clickCount: newClickCount,
        visibleLinesAbove: newVisibleLinesAbove,
        visibleLinesBelow: newVisibleLinesBelow,
        startLine: newStartLine,
        endLine: newEndLine
      });
    }
    // Trigger reactivity
    collapsedRegions = new Map(collapsedRegions);
  }

  function clearCollapsedRegions(): void {
    collapsedRegions.clear();
    collapsedRegions = new Map(collapsedRegions);
  }

  function setSelectedLines(range: SelectedLineRange | null): void {
    selectedLines = range;
  }

  function clearSelectedLines(): void {
    selectedLines = null;
  }

  return {
    get collapsedRegions() { return collapsedRegions; },
    get selectedLines() { return selectedLines; },
    initCollapsedRegion,
    getCollapsedRegion,
    updateCollapsedRegion,
    expandRegion,
    clearCollapsedRegions,
    setSelectedLines,
    clearSelectedLines
  };
}

export const uiStore = createUIStore();

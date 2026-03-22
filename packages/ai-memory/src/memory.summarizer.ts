import type { MemoryEntry } from './memory.types';

export function summarizeMemoryEntry(entry: MemoryEntry): string {
  return `${entry.title}: ${entry.summary}`;
}

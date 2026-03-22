import type { MemoryEntry } from './memory.types';

export function retrieveRelevantEntries(entries: MemoryEntry[], term: string): MemoryEntry[] {
  return entries.filter((entry) => entry.title.includes(term) || entry.summary.includes(term));
}

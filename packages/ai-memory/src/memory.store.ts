import type { MemoryEntry } from './memory.types';

export class InMemoryMemoryStore {
  private readonly entries: MemoryEntry[] = [];

  async insert(entry: MemoryEntry): Promise<void> {
    this.entries.unshift(entry);
  }

  async list(): Promise<MemoryEntry[]> {
    return this.entries;
  }
}

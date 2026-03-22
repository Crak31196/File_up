import type { MemoryEntry } from './memory.types';
import { InMemoryMemoryStore } from './memory.store';

export class MemoryService {
  constructor(private readonly store = new InMemoryMemoryStore()) {}

  async add(entry: MemoryEntry): Promise<void> {
    await this.store.insert(entry);
  }

  async list(): Promise<MemoryEntry[]> {
    return this.store.list();
  }
}

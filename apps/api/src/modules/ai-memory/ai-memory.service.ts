export class AIMemoryService {
  async list(): Promise<{ mode: string; readyToCode: boolean }> {
    return { mode: 'list_memory', readyToCode: true };
  }
}

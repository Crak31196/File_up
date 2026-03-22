export class ThreadsService {
  async generate(): Promise<{ mode: string; readyToCode: boolean }> {
    return { mode: 'generate_thread', readyToCode: true };
  }
}

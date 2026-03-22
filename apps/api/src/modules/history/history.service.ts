export class HistoryService {
  async execute(): Promise<{ module: string; ok: boolean }> {
    return { module: 'history', ok: true };
  }
}

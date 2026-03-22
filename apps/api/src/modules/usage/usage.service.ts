export class UsageService {
  async execute(): Promise<{ module: string; ok: boolean }> {
    return { module: 'usage', ok: true };
  }
}

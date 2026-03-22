export class AdminService {
  async execute(): Promise<{ module: string; ok: boolean }> {
    return { module: 'admin', ok: true };
  }
}

export class AuditService {
  async execute(): Promise<{ module: string; ok: boolean }> {
    return { module: 'audit', ok: true };
  }
}

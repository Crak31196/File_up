export class EntitlementsService {
  async execute(): Promise<{ module: string; ok: boolean }> {
    return { module: 'entitlements', ok: true };
  }
}

export class BillingService {
  async execute(): Promise<{ module: string; ok: boolean }> {
    return { module: 'billing', ok: true };
  }
}

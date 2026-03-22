export class SubscriptionsService {
  async execute(): Promise<{ module: string; ok: boolean }> {
    return { module: 'subscriptions', ok: true };
  }
}

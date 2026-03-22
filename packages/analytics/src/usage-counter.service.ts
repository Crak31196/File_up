export class UsageCounterService {
  async increment(metric: string, amount = 1): Promise<{ metric: string; amount: number }> {
    return { metric, amount };
  }
}

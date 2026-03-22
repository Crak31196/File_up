export class AnalyticsService {
  async getDashboard(): Promise<{ mode: string; readyToCode: boolean }> {
    return { mode: 'dashboard', readyToCode: true };
  }
}

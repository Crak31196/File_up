export class TrendRadarService {
  async list(): Promise<{ mode: string; readyToCode: boolean }> {
    return { mode: 'list_trends', readyToCode: true };
  }
}

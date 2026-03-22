export class OptimizationService {
  async optimize(): Promise<{ mode: string; readyToCode: boolean }> {
    return { mode: 'optimize_content', readyToCode: true };
  }
}

export class ExperimentsService {
  async list(): Promise<{ mode: string; readyToCode: boolean }> {
    return { mode: 'list_experiments', readyToCode: true };
  }
}

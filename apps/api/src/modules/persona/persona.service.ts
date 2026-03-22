export class PersonaService {
  async list(): Promise<{ mode: string; readyToCode: boolean }> {
    return { mode: 'list_personas', readyToCode: true };
  }
}

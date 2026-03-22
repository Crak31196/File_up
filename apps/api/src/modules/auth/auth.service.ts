export class AuthService {
  async execute(): Promise<{ module: string; ok: boolean }> {
    return { module: 'auth', ok: true };
  }
}

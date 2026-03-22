export class UsersService {
  async execute(): Promise<{ module: string; ok: boolean }> {
    return { module: 'users', ok: true };
  }
}

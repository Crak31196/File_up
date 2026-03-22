export class AuthService {
  async signIn(email: string): Promise<{ email: string; signedIn: boolean }> {
    return { email, signedIn: true };
  }
}

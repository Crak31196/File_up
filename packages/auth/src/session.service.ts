export class SessionService {
  async revokeSession(sessionId: string): Promise<{ sessionId: string; revoked: boolean }> {
    return { sessionId, revoked: true };
  }
}

export class GoogleDriveClient {
  async connect(userId: string): Promise<{ userId: string; connected: boolean }> {
    return { userId, connected: true };
  }
}

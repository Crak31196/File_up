export class GoogleDriveClient {
    async connect(userId) {
        return { userId, connected: true };
    }
}

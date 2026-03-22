export class ThreadsService {
    async generate() {
        return { mode: 'generate_thread', readyToCode: true };
    }
}

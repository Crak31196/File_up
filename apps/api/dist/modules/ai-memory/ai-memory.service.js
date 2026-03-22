export class AIMemoryService {
    async list() {
        return { mode: 'list_memory', readyToCode: true };
    }
}

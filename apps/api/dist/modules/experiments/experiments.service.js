export class ExperimentsService {
    async list() {
        return { mode: 'list_experiments', readyToCode: true };
    }
}

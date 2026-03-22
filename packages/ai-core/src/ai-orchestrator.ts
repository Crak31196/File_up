import { routeModel, type AITask, type RoutingContext, type ModelTier } from './provider-router';

export type OrchestratorResult = {
  task: AITask;
  modelTier: ModelTier;
  input: unknown;
  status: 'queued' | 'ready';
};

export class AIOrchestrator {
  static async run(task: AITask, input: unknown, context: RoutingContext = {}): Promise<OrchestratorResult> {
    return {
      task,
      modelTier: routeModel(task, context),
      input,
      status: 'ready'
    };
  }
}

export class AutomationService {
    async listRules() {
        return { mode: 'automation_rules', readyToCode: true };
    }
    async createRule() {
        return { mode: 'automation_create_rule', readyToCode: true };
    }
    async describeOwnProfileServices() {
        return {
            services: ['reply', 'like', 'repost'],
            activation: 'manual_selectable',
            execution: 'background_worker',
            plans: ['platinum', 'diamond']
        };
    }
}

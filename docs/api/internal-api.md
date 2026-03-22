# Internal API

## Main service contracts
- `EntitlementsService.resolve(planCode)`
- `ProviderRouter.route(task, context)`
- `RepliesService.generate(input)`
- `RepliesService.score(input)`
- `RepliesService.optimize(input)`
- `RepliesService.runLoop(input)`
- `TrendRadarService.listOpportunities(userId)`
- `AutomationService.toggleRule(id, enabled)`
- `AnalyticsService.getDashboard(userId)`
- `MemoryService.summarizeUserPerformance(userId)`

## Internal events worth standardizing
- generation.requested
- generation.completed
- scorecard.created
- optimization.completed
- automation.run.started
- automation.run.completed
- metrics.snapshot.created
- memory.summary.created
- safety.event.created

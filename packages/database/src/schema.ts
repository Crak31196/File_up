export const tableGroups = {
  identity: ['users', 'user_profiles', 'sessions'],
  billing: ['plans', 'plan_features', 'subscriptions', 'invoices'],
  integrations: ['connected_accounts', 'oauth_tokens', 'automation_permissions'],
  personas: ['personas', 'persona_traits', 'persona_rules'],
  generation: ['source_contents', 'generation_requests', 'generation_candidates'],
  scoring: ['scorecards', 'score_dimensions', 'optimization_runs'],
  publishing: ['published_contents', 'content_metrics_snapshots'],
  learning: ['memory_entries', 'memory_tags', 'learning_signals', 'user_learning_profiles'],
  trends: ['trends', 'trend_matches'],
  automation: ['automation_rules', 'automation_runs'],
  experiments: ['experiments', 'experiment_variants', 'experiment_results'],
  safety: ['safety_events', 'account_safety_scores'],
  internal: ['audit_logs', 'prompt_versions', 'changelog_entries']
} as const;

export const databaseTables = Object.values(tableGroups).flat();
export type DatabaseTable = (typeof databaseTables)[number];

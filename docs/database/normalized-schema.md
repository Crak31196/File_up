# Fully Normalized Database Schema

## Identity
### users
- id
- email
- name
- password_hash nullable
- status
- created_at
- updated_at

### user_profiles
- user_id PK/FK
- avatar_url
- timezone
- default_persona_id nullable
- onboarded_at
- last_active_at

### sessions
- id
- user_id
- refresh_token_hash
- user_agent
- ip_address
- expires_at
- created_at
- revoked_at nullable

## Billing
### plans
- id
- code
- name
- billing_interval
- price_cents
- currency
- is_active

### plan_features
- id
- plan_id
- feature_key
- feature_value_json

### subscriptions
- id
- user_id
- plan_id
- provider
- provider_subscription_id
- status
- current_period_start
- current_period_end
- cancel_at_period_end
- created_at
- updated_at

### invoices
- id
- subscription_id
- provider_invoice_id
- amount_cents
- currency
- status
- issued_at
- paid_at nullable

## Integrations
### connected_accounts
- id
- user_id
- provider
- provider_user_id
- username
- display_name
- created_at
- updated_at

### oauth_tokens
- id
- connected_account_id
- access_token_encrypted
- refresh_token_encrypted nullable
- scope
- expires_at nullable
- created_at
- updated_at

### automation_permissions
- id
- connected_account_id
- can_read
- can_post
- can_schedule
- can_automate
- granted_at
- revoked_at nullable

## Personas
### personas
- id
- user_id
- name
- description
- emoji_usage
- humor_level
- aggression_level
- authority_level
- created_at
- updated_at

### persona_traits
- id
- persona_id
- trait_type
- value

### persona_rules
- id
- persona_id
- rule_type
- rule_text

## Source and generation
### source_contents
- id
- user_id
- source_type
- external_ref
- raw_text
- normalized_text
- metadata_json
- created_at

### generation_requests
- id
- user_id
- connected_account_id nullable
- content_intent
- tone_mode nullable
- utility_mode nullable
- persona_id nullable
- source_content_id nullable
- status
- request_payload_json
- created_at
- updated_at

### generation_candidates
- id
- generation_request_id
- candidate_index
- content_text
- is_optimized
- parent_candidate_id nullable
- created_at

## Scoring and optimization
### scorecards
- id
- generation_candidate_id
- final_score
- decision
- strengths_json
- weaknesses_json
- risks_json
- optimization_hints_json
- created_at

### score_dimensions
- id
- scorecard_id
- dimension_key
- score_value

### optimization_runs
- id
- generation_candidate_id
- scorecard_id
- optimizer_model
- optimized_text
- expected_gain_json
- changes_json
- created_at

## Publishing and performance
### published_contents
- id
- user_id
- connected_account_id
- source_candidate_id nullable
- external_post_id
- content_type
- posted_text
- posted_at
- metadata_json

### content_metrics_snapshots
- id
- published_content_id
- snapshot_at
- impressions
- likes
- replies
- reposts
- bookmarks
- profile_visits
- follows_gained

## Learning and memory
### memory_entries
- id
- user_id nullable
- scope
- memory_type
- title
- summary
- source_ref
- created_at

### memory_tags
- id
- memory_entry_id
- tag

### learning_signals
- id
- user_id
- published_content_id
- tone_mode nullable
- persona_id nullable
- topic_label nullable
- performance_score
- created_at

### user_learning_profiles
- id
- user_id
- summary_json
- updated_at

### topic_hook_profiles
- id
- user_id
- topic_domain
- confidence_score
- top_hook_patterns_json
- top_keywords_json
- top_hashtags_json
- evidence_post_count
- refreshed_at

### hook_learning_events
- id
- user_id
- published_content_id nullable
- topic_domain
- hook_pattern
- keyword_set_json
- hashtag_set_json
- performance_label
- created_at

## Trends
### trends
- id
- provider
- label
- category
- region
- momentum_score
- saturation_score
- created_at

### trend_matches
- id
- user_id
- trend_id
- fit_score
- suggested_angle
- suggested_format
- created_at

## Automation
### automation_rules
- id
- user_id
- connected_account_id
- name
- trigger_type
- conditions_json
- actions_json
- is_enabled
- created_at
- updated_at

### automation_runs
- id
- automation_rule_id
- status
- trigger_payload_json
- result_payload_json
- created_at
- completed_at nullable

### automation_service_settings
- id
- user_id
- connected_account_id
- service_key
- is_enabled
- requires_approval
- max_daily_runs
- config_json
- updated_at

## Experiments
### experiments
- id
- user_id
- name
- content_type
- hypothesis
- status
- created_at
- ended_at nullable

### experiment_variants
- id
- experiment_id
- label
- content_text
- metadata_json

### experiment_results
- id
- experiment_variant_id
- metric_key
- metric_value
- recorded_at

## Safety and internal system
### safety_events
- id
- user_id nullable
- connected_account_id nullable
- event_type
- severity
- payload_json
- created_at

### account_safety_scores
- id
- connected_account_id
- score
- reasons_json
- calculated_at

### audit_logs
- id
- actor_user_id nullable
- action
- entity_type
- entity_id
- payload_json
- created_at

### prompt_versions
- id
- prompt_key
- version
- content_hash
- content_text
- created_at

### changelog_entries
- id
- title
- entry_type
- summary
- metadata_json
- created_at

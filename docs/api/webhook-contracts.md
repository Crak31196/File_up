# Webhook Contracts

## Billing webhook
Used for subscription lifecycle updates.

Recommended events:
- checkout.completed
- invoice.paid
- invoice.payment_failed
- customer.subscription.updated
- customer.subscription.deleted

## Internal automation webhook shape
```json
{
  "event": "automation.run.completed",
  "id": "evt_123",
  "createdAt": "2026-03-19T00:00:00Z",
  "payload": {
    "ruleId": "rule_123",
    "status": "success"
  }
}
```

## Rules
- verify signatures before parsing payloads
- reject replays using event ids
- log all billing-affecting webhook decisions

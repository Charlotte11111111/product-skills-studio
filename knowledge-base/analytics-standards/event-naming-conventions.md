# Event Naming Conventions

## Standard Format: object_action

All analytics events follow the `object_action` naming pattern in lowercase with underscores.

## Core Rules

1. **Lowercase with underscores**: `signup_completed`, not `SignupCompleted`
2. **Be specific**: `cta_hero_clicked` over `button_clicked`
3. **Context in properties**: Put page/location in event properties, not the name
4. **Past tense for completed actions**: `purchase_completed`, `form_submitted`
5. **Present tense for states**: `page_viewed`, `modal_opened`
6. **No PII in event names or properties**

## Event Categories

### Page Events

| Event Name | Properties | Trigger |
|-----------|-----------|---------|
| page_viewed | page_title, page_location | Page load |
| modal_opened | modal_name | Modal display |
| modal_closed | modal_name, action | Modal dismiss |

### User Action Events

| Event Name | Properties | Trigger |
|-----------|-----------|---------|
| button_clicked | button_text, location | Button click |
| form_submitted | form_name, form_location | Form submit success |
| form_error | form_name, error_type | Form validation fail |
| search_performed | query, results_count | Search submit |

### Conversion Events

| Event Name | Properties | Trigger |
|-----------|-----------|---------|
| signup_completed | method, plan | Registration success |
| login_completed | method | Login success |
| purchase_completed | plan, value, currency | Payment success |
| subscription_cancelled | reason, plan | Cancellation confirm |

### Product Events

| Event Name | Properties | Trigger |
|-----------|-----------|---------|
| feature_used | feature_name | Feature interaction |
| onboarding_step_completed | step_number, step_name | Step completion |
| workflow_started | workflow_type | Workflow initiation |
| workflow_completed | workflow_type, duration_ms | Workflow finish |

## Standard Properties

Every event should include these properties when available:

| Property | Type | Description |
|----------|------|-------------|
| page_title | string | Current page title |
| page_location | string | Full URL path |
| user_id | string | Authenticated user ID (hashed) |
| user_type | string | free / pro / enterprise |
| session_id | string | Current session identifier |

## KPI Framework

### North Star Metric

Define one primary metric that best captures product value delivery.

### Supporting Metrics

| Level | Purpose | Example |
|-------|---------|---------|
| Primary | Direct measure of feature success | Workflow completion rate |
| Secondary | Explains how/why primary moved | Step drop-off rate |
| Guardrail | Must not degrade | Page load time, error rate |

## Implementation Notes

- Use Google Tag Manager dataLayer for web events
- Validate events in GA4 DebugView before production
- Document all events in a tracking plan before development
- Review event taxonomy quarterly for consistency

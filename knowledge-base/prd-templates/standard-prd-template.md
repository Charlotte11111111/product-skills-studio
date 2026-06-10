# Standard PRD Template

## Overview

This template defines the standard structure for Product Requirements Documents (PRDs) in Product Skills Studio.

## Problem Statement

Describe the user problem from the user's perspective. Include:
- Who experiences this problem
- How frequently it occurs
- Current workarounds and their limitations
- Quantitative evidence (data, user feedback, support tickets)

## Solution

Describe the proposed solution from the user's perspective:
- What the user will be able to do
- How their experience will change
- Key differentiators from existing solutions

## User Stories

Each user story follows the format:

> As a [actor], I want [feature], so that [benefit]

### Story Quality Checklist

- [ ] Actor is a specific user type, not "user"
- [ ] Feature describes observable behavior
- [ ] Benefit explains business or user value
- [ ] Acceptance criteria are testable

### Example User Stories

1. As a mobile bank customer, I want to see my account balance on the home screen, so that I can make informed spending decisions without navigating to a separate page.

2. As a mobile bank customer, I want to receive a push notification when my balance drops below a threshold I set, so that I can avoid overdraft fees.

## Implementation Decisions

Document key technical decisions:
- Modules to build or modify
- Interface changes
- Architecture decisions
- Schema changes
- API contracts
- Specific interaction patterns

Do NOT include file paths or code snippets that may become outdated.

## Testing Decisions

Define what constitutes good tests:
- Test external behavior, not implementation details
- Modules to test
- Test precedents from the codebase

## Out of Scope

Explicitly list what this PRD does NOT cover:
- Features deferred to future iterations
- Related but separate initiatives
- Edge cases handled in follow-up PRDs

## Further Notes

Additional context, open questions, or dependencies.

## PRD Quality Rubric

| Dimension | Weight | Criteria |
|-----------|--------|----------|
| Problem clarity | 20% | Problem is specific, evidenced, and user-centric |
| Solution fit | 20% | Solution directly addresses the stated problem |
| Story completeness | 25% | Stories cover all features with acceptance criteria |
| Technical clarity | 15% | Implementation decisions are actionable |
| Scope discipline | 10% | Out of scope is explicit and reasonable |
| Testability | 10% | Testing approach is defined and practical |

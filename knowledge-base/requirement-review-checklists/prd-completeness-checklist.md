# PRD Completeness Checklist

## Purpose

Use this checklist during requirement review to assess PRD quality before engineering kickoff.

## Background & Goals

| # | Check Item | Pass Criteria |
|---|-----------|---------------|
| 1 | Problem statement exists | Clear user problem, not solution |
| 2 | Data/feedback support | Quantitative or qualitative evidence cited |
| 3 | Success metrics defined | Specific, measurable KPIs with targets |
| 4 | Business rationale | Why now? What happens if we don't build? |

## User Scenarios

| # | Check Item | Pass Criteria |
|---|-----------|---------------|
| 5 | Core happy path | Primary user flow documented step-by-step |
| 6 | Edge cases | Empty state, error state, permission denied |
| 7 | Multi-device | Mobile vs desktop differences noted |
| 8 | First-time user | Onboarding / empty state experience defined |

## Business Rules

| # | Check Item | Pass Criteria |
|---|-----------|---------------|
| 9 | Field definitions | All data fields typed and constrained |
| 10 | State transitions | Status flows documented with triggers |
| 11 | Permissions | Role-based access clearly defined |
| 12 | Validation rules | Input validation with error messages |

## Interaction Design

| # | Check Item | Pass Criteria |
|---|-----------|---------------|
| 13 | Wireframes/mockups | Visual reference attached or linked |
| 14 | Loading states | Skeleton/spinner defined for async operations |
| 15 | Error feedback | User-visible error messages specified |
| 16 | Success feedback | Confirmation patterns defined |

## Technical Constraints

| # | Check Item | Pass Criteria |
|---|-----------|---------------|
| 17 | Data sources | Where data comes from is specified |
| 18 | API contracts | Request/response schemas defined |
| 19 | Performance requirements | Latency, throughput, or load targets |
| 20 | Dependencies | External services or teams identified |

## Acceptance & Scope

| # | Check Item | Pass Criteria |
|---|-----------|---------------|
| 21 | Acceptance criteria | Each story has testable pass/fail conditions |
| 22 | Out of scope | Explicit list of excluded features |
| 23 | Impact analysis | Effect on existing features documented |
| 24 | Migration plan | Data migration or backward compatibility addressed |

## Risk & Compliance

| # | Check Item | Pass Criteria |
|---|-----------|---------------|
| 25 | Privacy impact | PII handling and consent requirements |
| 26 | Legal/compliance | Regulatory requirements identified |
| 27 | Rollback plan | How to revert if launch fails |

## Scoring Guide

- **Complete**: Information is sufficient, no obvious gaps
- **Partial**: Basic information present but lacks detail
- **Missing**: Not mentioned or severely inadequate

**Pass threshold**: No dimension rated "Missing", ≤ 2 dimensions rated "Partial"

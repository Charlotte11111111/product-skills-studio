# Case Study: SaaS Onboarding Optimization

## Background

A B2B SaaS project management tool with 50k MAU faced a critical onboarding problem: 68% of new signups never completed setup, and Day-7 retention was 22%.

## Problem Discovery

### User Research Findings

- 12 user interviews with churned signups
- Support ticket analysis: 340 tickets/month tagged "getting started"
- Funnel data: 68% drop-off between signup and first project creation

### Root Causes

1. **Blank canvas problem**: Users didn't know what to create first
2. **Feature overwhelm**: 47 features visible on first login
3. **No progress indication**: Users couldn't tell how much setup remained

## Product Concept

### Recommended Solution: Guided Onboarding Wizard

A step-by-step wizard that:
1. Asks about team size and use case (personalization)
2. Creates a pre-configured project template
3. Invites team members
4. Shows a progress checklist on the dashboard

### Success Metrics

| Metric | Baseline | Target |
|--------|----------|--------|
| Onboarding completion rate | 32% | 55% |
| Day-7 retention | 22% | 35% |
| Time to first project | 12 min | 5 min |
| Support tickets (onboarding) | 340/mo | 200/mo |

## PRD Highlights

### Key User Stories

1. As a new team admin, I want to select my team's use case during signup, so that my workspace is pre-configured with relevant templates.

2. As a new user, I want to see a progress checklist on my dashboard, so that I know exactly what steps remain to get started.

3. As a new team admin, I want to invite teammates during onboarding, so that my team can collaborate from day one.

### Out of Scope (V1)

- Video tutorials
- Interactive product tours
- AI-powered setup recommendations

## Experiment Plan

### Test 1: Wizard vs Current Experience

- **Hypothesis**: Guided wizard will increase onboarding completion by 20%+
- **Primary metric**: Onboarding completion rate
- **Sample size**: 4,000 users per variant (5% baseline, 20% MDE)
- **Duration**: 3 weeks

## Analytics Tracking Plan

| Event | Properties | Purpose |
|-------|-----------|---------|
| onboarding_started | source | Funnel entry |
| onboarding_step_completed | step_number, step_name | Step analysis |
| onboarding_completed | duration_ms, template_used | Completion tracking |
| onboarding_skipped | step_number | Drop-off analysis |
| first_project_created | template_id, time_since_signup | Activation metric |

## Results (Simulated for Portfolio)

- Onboarding completion: 32% → 51% (+59% relative)
- Day-7 retention: 22% → 31%
- Support tickets: 340 → 215/month
- Decision: Ship wizard to 100% of new signups

## Lessons Learned

1. Personalization (use case selection) drove 40% of the lift
2. Progress checklist reduced "am I done?" support tickets by 60%
3. Template quality mattered more than number of templates offered

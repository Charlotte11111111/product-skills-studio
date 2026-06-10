# Experiment Design Guide

## Hypothesis Framework

Every experiment must start with a structured hypothesis:

```
Because [observation/data],
We believe [change]
Will result in [expected outcome]
For [target audience].
We'll know this is true when [metric] [direction] by [amount].
```

### Strong vs Weak Hypotheses

**Weak**: "Changing the button color might increase clicks."

**Strong**: "Because 62% of users scroll past the CTA without clicking (heatmap data), we believe making the CTA sticky on scroll will increase click-through rate by 15%+ for new visitors."

## Test Design Principles

### One Variable Rule

Each test changes exactly ONE element. Multiple changes make results uninterpretable.

### Minimum Detectable Effect (MDE)

Define the smallest improvement worth detecting before calculating sample size.

### Pre-commitment

- Sample size calculated before launch
- Primary metric defined before launch
- No peeking at results before reaching sample size

## Sample Size Quick Reference

| Baseline Rate | 10% Lift | 20% Lift | 50% Lift |
|--------------|----------|----------|----------|
| 1% | 150k/variant | 39k/variant | 6k/variant |
| 3% | 47k/variant | 12k/variant | 2k/variant |
| 5% | 27k/variant | 7k/variant | 1.2k/variant |
| 10% | 12k/variant | 3k/variant | 550/variant |

Assumptions: 95% confidence, 80% power, two-tailed test.

## Metric Selection

### Primary Metric

- Single metric that determines test outcome
- Directly tied to hypothesis
- Example: signup conversion rate

### Secondary Metrics

- Help explain mechanism of change
- Example: time on page, scroll depth

### Guardrail Metrics

- Must not significantly degrade
- Example: page load time, support ticket volume, refund rate

## Traffic Allocation

| Strategy | Split | Use Case |
|----------|-------|----------|
| Standard | 50/50 | Default A/B |
| Conservative | 90/10 | High-risk changes |
| Ramp | 5→25→50 | Technical risk mitigation |

## Pre-launch Checklist

- [ ] Hypothesis documented with data support
- [ ] Primary metric defined and instrumented
- [ ] Sample size calculated with MDE
- [ ] Variants implemented and QA'd
- [ ] Tracking verified in staging
- [ ] Guardrail metrics monitored
- [ ] Stakeholders aligned on decision criteria

## Analysis Framework

1. Did we reach sample size?
2. Is the result statistically significant (p < 0.05)?
3. Is the effect size practically meaningful?
4. Are secondary metrics consistent?
5. Are guardrail metrics healthy?
6. Any segment-specific effects?

## Common Pitfalls

- Testing changes too small to detect
- Stopping early when results look good (peeking problem)
- Modifying variants mid-test
- Cherry-picking favorable segments post-hoc
- Ignoring confidence intervals

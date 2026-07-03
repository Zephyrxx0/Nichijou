# Context Map

## Contexts

- [Engine](./contexts/engine/CONTEXT.md) — ingests city data, fuses signals, detects anomalies, produces ranked Insights
- [Daily Briefing](./contexts/daily-briefing/CONTEXT.md) — generates and delivers personalized daily card items to a Resident
- [Conversation](./contexts/conversation/CONTEXT.md) — handles free-form and card-initiated questions with cross-domain reasoning

## Relationships

- **Engine → Daily Briefing**: Daily Briefing queries Engine for Insights scoped to a Resident's profile
- **Engine → Conversation**: Conversation queries Engine for Observations, Anomalies, and Insights relevant to a question
- **Daily Briefing → Conversation**: Daily Briefing passes a card item's underlying Insight as pre-loaded context into a Conversation thread

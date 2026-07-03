# Conversation

Handles free-form and Insight-initiated questions with cross-domain reasoning, powered by the Engine.

## Language

**Question**:
The atomic unit of input — a single discrete thing asked. Carries optional provenance: linked to a specific Insight (from Daily Briefing, via card tap) or free-standing. Free-standing Questions start a new Thread.
_Avoid_: Ask, query, prompt, message

**Thread**:
A sequence of one or more Questions and their Answers sharing a single Context. Created from a Card Item tap (which passes an Insight ID — the Thread is seeded with that Insight's Context) or from a free-form Question (which starts with no inherited Context). Follow-up Questions extend the Thread without starting over. A tap-initiated Thread receives an initial summary Answer from the Engine before the Resident types their first Question. Threads are immutable once created — no closing, archiving, or reopening. Tapping the same Insight on different days creates separate Threads.
_Avoid_: Conversation, session, chat, dialogue

**Answer**:
The Engine-informed, cross-domain reasoned output for a Question. Always one direct sentence, never a list of sources or links. Carries a Confidence level. Low-confidence Answers remain direct but acknowledge the data gap ("I don't have data on that yet, but the parks department usually updates this in spring").
_Avoid_: Response, reply, result, explanation

**Context** (of a Thread):
The set of domain scopes and prior Questions that constrain how the Engine reasons about the current Question. An Insight-initiated Thread inherits its Context from the originating Insight; a free-form Thread builds its Context from the first Question and accumulates with each follow-up.
_Avoid_: Scope, history, session state

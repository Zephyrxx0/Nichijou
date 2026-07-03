# Daily Briefing

Produces each Resident's Daily Card — a ranked set of decision-phrased items personalized from Engine Insights.

## Language

**Daily Card**:
The ordered set of 3–5 Card Items delivered to a Resident on a given day. This is the entire "front door" product experience — one glance, often the only interaction.
_Avoid_: Briefing, feed, dashboard, morning card

**Card Item**:
A single decision-phrased entry on the Daily Card, wrapping exactly one Insight from the Engine. Adds natural-language copy written in the Resident's tone, a display rank, and a tap target. On tap, passes its Insight ID to Conversation, which seeds a new Thread with the Insight's Context and generates an initial summary Answer.
_Avoid_: Item, row, entry, notification, nudge

**Profile**:
The minimal set of Resident-declared attributes that determine Insight selection and phrasing. Composed of: **Home Location** (neighborhood/ward), an optional **Commute Corridor** (named transit lines or a general direction), one or more Household Signals, and domain sensitivity preferences. Home Location scopes all geo-dependent Insights; Commute Corridor scopes transit-specific Insights. Domain preferences act exclusively as Steady-State triggers — they tell the Engine which Domains to generate "all clear" confirmations for on quiet days. Anomaly Insights ignore preferences and always surface.
_Avoid_: Preferences, settings, personalization config, user data

**Household Signal**:
A single binary fact about the Resident's household that changes how Card Items are phrased and ranked (e.g. "has children," "has a regular health need"). Collected once at onboarding, editable later.
_Avoid_: Tag, flag, preference, persona

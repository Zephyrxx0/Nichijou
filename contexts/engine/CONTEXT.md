# Engine

Ingests raw multi-domain city data, detects meaningful patterns, and produces ranked insights for the Daily Briefing and Conversation contexts.

## Language

### Core Pipeline

**Observation**:
A single, timestamped data point from one source in one domain (e.g. an AQI reading at sensor #47, a bus arrival time at a stop).
_Avoid_: Signal, data point, event, metric

**Anomaly**:
A detected deviation, trend, or pattern across Observations that crosses a significance threshold. Covers both discrete anomalies ("sudden spike in water usage") and emergent patterns ("bus delay building over 3 days").
_Avoid_: Pattern, alert, flag, event

**Insight**:
A personalized, ranked item produced by fusing Observations and Anomalies against a Resident's Profile. Comes in two classes: **Anomaly Insights** (driven by detected Anomalies) and **Steady-State Insights** (confirming normalcy in declared domains of interest when no Anomalies are active). Anomaly Insights rank higher. Ready for consumption by Daily Briefing (becomes a Card Item) or Conversation (as reasoning material for an Answer). The Engine produces Insights; it does not deliver them to the user.
_Avoid_: Card item, recommendation, briefing item, suggestion

### Data Organization

**Domain**:
A category of city data streams sharing a common structure and source type (e.g. Transit, Environment, Healthcare Access, Community Programs, Citizen Reports).
_Avoid_: Data source, data stream, channel

**Source**:
A specific, addressable origin of Observations within a Domain (e.g. "CTA Bus Tracker API", "AirNow AQI feed", "City 311 database").
_Avoid_: Provider, feed, endpoint

### Telemetry

**Engagement**:
A single anonymized, timestamped record of a Resident interacting with an Insight — via a Card Item tap, follow-up Question, or card view. Carries: the Insight's Domain(s), a geo-granularity (ward/neighborhood, never exact), a timestamp, and an interaction type. The Engine aggregates Engagements into Anomalies (e.g. "spike in storm-related Engagements in Ward 4"). The Planner sees only aggregates.
_Avoid_: Interaction, footprint, event, activity, signal

### Planner Projection

**Pulse**:
A detected aggregate pattern from Engagements that has crossed a significance threshold, surfaced in the Planner View. A Pulse clusters Engagements by Domain, Location (ward/neighborhood granularity), and Time window. Example: "Storm-related Engagements spiking in Wards 4, 7, and 9 over the last 4 hours."
_Avoid_: Aggregate signal, cluster, trend, alert, insight

**Planner View**:
The read-only UI projection that displays Pulses. Not a bounded context — a simple view of Engine state, surfaced only during the demo's closing beat. No management, drill-down, or configuration.
_Avoid_: Dashboard, admin panel, control center

### Actors

**Resident**:
The person whose personalization profile and anonymized interactions drive Insight generation. The Engine does not know the Resident's identity — only their profile vector and interaction telemetry.
_Avoid_: User, citizen, person, customer

**Planner**:
A city stakeholder who consumes anonymized, aggregated telemetry from the Engine — never individual Resident data.
_Avoid_: Admin, operator, analyst

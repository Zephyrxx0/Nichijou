# Use shadcn-map (Leaflet) in Planner View only

We chose `@shadcn-map/map` (a shadcn/ui-styled React Leaflet wrapper) for the Planner View's ward-level Pulse map. Free, open-source, no API key, uses OpenStreetMap tiles.

Maps appear in exactly one place: the Planner View during the demo's closing beat, showing Pulses as colored ward overlays. The Resident app (Daily Card + Conversation) never renders a map — it's text cards by design. Engine proximity calculations use hardcoded lat/lng lookup tables, not a geocoding API.

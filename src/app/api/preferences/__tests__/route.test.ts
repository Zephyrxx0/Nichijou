/**
 * ONB-03: POST /api/preferences writes to DB; GET reads back
 *
 * Tests:
 * - POST with valid data saves to SQLite user_preferences table (INSERT)
 * - POST with valid data updates existing row (UPDATE)
 * - POST with invalid homeWard returns 400
 * - POST with missing fields returns 400 (Zod validation)
 * - GET returns saved preferences when row exists
 * - GET returns { preferences: null } when no row exists
 */

import { describe, expect, it, beforeEach, vi } from "vitest";
import Database from "better-sqlite3";
import { createSchema } from "@/db/schema";

// Use a mutable test DB that beforeEach can swap out
let testDb: Database.Database;

vi.mock("@/db", () => ({
  getDB: () => testDb,
}));

// Import after mock is established (vi.mock hoists)
import { POST, GET } from "../route";

function freshDb(): Database.Database {
  const db = new Database(":memory:");
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  createSchema(db);
  return db;
}

describe("POST /api/preferences", () => {
  beforeEach(() => {
    testDb = freshDb();
  });

  it("saves valid preferences to the user_preferences table via INSERT", async () => {
    const body = {
      homeWard: "5",
      commuteCorridor: "22 Clark",
      householdSignals: ["has_children"],
      domainInterests: ["transit", "healthcare"],
    };

    const request = new Request("http://localhost/api/preferences", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const response = await POST(request);
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json).toEqual({ ok: true });

    // Verify data was saved by reading back
    const getResponse = await GET();
    const getJson = await getResponse.json();
    expect(getJson.preferences).not.toBeNull();
    expect(getJson.preferences.home_ward).toBe("5");
    expect(getJson.preferences.commute_corridor).toBe("22 Clark");
    expect(JSON.parse(getJson.preferences.household_signals)).toEqual(["has_children"]);
    expect(JSON.parse(getJson.preferences.domain_interests)).toEqual(["transit", "healthcare"]);
  });

  it("updates existing preferences via UPDATE instead of inserting a second row", async () => {
    // Insert first
    await POST(
      new Request("http://localhost/api/preferences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          homeWard: "1",
          commuteCorridor: "",
          householdSignals: [],
          domainInterests: [],
        }),
      })
    );

    // Update with new data
    const updateBody = {
      homeWard: "42",
      commuteCorridor: "Blue Line",
      householdSignals: ["health_needs", "mobility_aid"],
      domainInterests: ["community"],
    };

    const response = await POST(
      new Request("http://localhost/api/preferences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updateBody),
      })
    );

    expect(response.status).toBe(200);

    // Verify only one row exists with updated data
    const getResponse = await GET();
    const getJson = await getResponse.json();
    expect(getJson.preferences.home_ward).toBe("42");
    expect(getJson.preferences.commute_corridor).toBe("Blue Line");
    expect(JSON.parse(getJson.preferences.household_signals)).toEqual([
      "health_needs",
      "mobility_aid",
    ]);
    expect(JSON.parse(getJson.preferences.domain_interests)).toEqual([
      "community",
    ]);
  });

  it("returns 400 when homeWard is not a number between 1 and 50", async () => {
    const request = new Request("http://localhost/api/preferences", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        homeWard: "999",
        commuteCorridor: "",
        householdSignals: [],
        domainInterests: [],
      }),
    });

    const response = await POST(request);
    expect(response.status).toBe(400);
    const json = await response.json();
    expect(json.error).toBe("Invalid preferences");
  });

  it("returns 400 when homeWard is non-numeric string", async () => {
    const request = new Request("http://localhost/api/preferences", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        homeWard: "not-a-number",
        commuteCorridor: "",
        householdSignals: [],
        domainInterests: [],
      }),
    });

    const response = await POST(request);
    expect(response.status).toBe(400);
  });

  it("returns 400 when required homeWard field is missing", async () => {
    const request = new Request("http://localhost/api/preferences", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        commuteCorridor: "test",
        householdSignals: [],
        domainInterests: [],
      }),
    });

    const response = await POST(request);
    expect(response.status).toBe(400);
  });

  it("stores domain_interests as a JSON string in the database", async () => {
    const body = {
      homeWard: "10",
      commuteCorridor: "",
      householdSignals: [],
      domainInterests: ["transit", "reports"],
    };

    await POST(
      new Request("http://localhost/api/preferences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
    );

    const getResponse = await GET();
    const getJson = await getResponse.json();
    const parsed = JSON.parse(getJson.preferences.domain_interests);
    expect(parsed).toEqual(["transit", "reports"]);
  });
});

describe("GET /api/preferences", () => {
  beforeEach(() => {
    testDb = freshDb();
  });

  it("returns { preferences: null } when no preferences have been saved", async () => {
    const response = await GET();
    expect(response.status).toBe(200);
    const json = await response.json();
    expect(json.preferences).toBeNull();
  });

  it("returns the saved preferences row when it exists", async () => {
    // Save preferences first
    await POST(
      new Request("http://localhost/api/preferences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          homeWard: "25",
          commuteCorridor: "Red Line",
          householdSignals: ["pet_friendly"],
          domainInterests: ["environment"],
        }),
      })
    );

    const response = await GET();
    expect(response.status).toBe(200);
    const json = await response.json();
    expect(json.preferences).not.toBeNull();
    expect(json.preferences.home_ward).toBe("25");
    expect(json.preferences.commute_corridor).toBe("Red Line");
    expect(json.preferences).toHaveProperty("created_at");
  });
});

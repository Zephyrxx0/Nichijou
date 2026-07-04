import { tool } from 'ai';
import { z } from 'zod';
import { getDB } from '@/db';
import type { UserPreferencesRow } from '@/db/types';

export const getPreferences = tool({
  description: 'Query user preferences including their home ward, commute corridor, and household signals. Call this first when the user asks about "my commute", "my neighborhood", "my ward", or uses other personal references.',
  parameters: z.object({}),
  inputExamples: [
    { input: {} }
  ],
  execute: async () => {
    try {
      const db = getDB();
      const pref = db.prepare('SELECT * FROM user_preferences LIMIT 1').get() as UserPreferencesRow | undefined;
      
      if (!pref) {
        return {
          success: true,
          hasPreferences: false,
        };
      }

      let householdSignals: string[] = [];
      try {
        householdSignals = JSON.parse(pref.household_signals);
      } catch (e) {
        // Ignore parse error
      }

      let domainInterests: string[] = [];
      try {
        domainInterests = JSON.parse(pref.domain_interests);
      } catch (e) {
        // Ignore parse error
      }

      return {
        success: true,
        hasPreferences: true,
        home_ward: pref.home_ward,
        commute_corridor: pref.commute_corridor,
        household_signals: householdSignals,
        domain_interests: domainInterests,
      };
    } catch (e: any) {
      throw new Error(`Tool execution failed: ${e.message}`);
    }
  }
});

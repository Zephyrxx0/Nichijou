import { tool } from 'ai';
import { z } from 'zod';
import { getDB } from '@/db';
import { getCommunityByWard } from '@/db/queries/community';
import { resolveWardId } from './index';

export const queryCommunity = tool({
  description: 'Query community programs and events by ward. Returns programs by category, participant counts, capacity, and active status. Use when asked about neighborhood events, community programs, or local activities.',
  parameters: z.object({
    ward: z.string().describe('The ward name (downtown, midtown, riverside, suburbs, industrial) or numeric ID (1-50).'),
    dateFrom: z.string().describe('The start date in YYYY-MM-DD format (e.g., 2026-06-25).'),
  }),
  inputExamples: [
    { input: { ward: "downtown", dateFrom: "2026-07-04" } },
  ],
  execute: async ({ ward, dateFrom }) => {
    try {
      const wardId = resolveWardId(ward);
      const db = getDB();
      const sinceDate = dateFrom ? `${dateFrom} 00:00:00` : '2026-06-25 00:00:00';
      
      const observations = getCommunityByWard(db, wardId, sinceDate);
      
      const programs = Array.from(new Set(observations.map(o => o.program_name)));
      
      const latestStatus = programs.map(program => {
        const obs = observations.filter(o => o.program_name === program);
        const latest = obs[obs.length - 1];
        return {
          program,
          category: latest.category,
          participants: latest.participant_count,
          capacity: latest.capacity,
          status: latest.status,
        };
      });

      return {
        success: true,
        ward: wardId,
        activePrograms: latestStatus.filter(p => p.status === 'Active'),
        inactivePrograms: latestStatus.filter(p => p.status !== 'Active'),
      };
    } catch (e: any) {
      throw new Error(`Tool execution failed: ${e.message}`);
    }
  }
});

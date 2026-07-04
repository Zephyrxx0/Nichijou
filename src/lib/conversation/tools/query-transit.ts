import { tool } from 'ai';
import { z } from 'zod';
import { getDB } from '@/db';
import { getTransitByWard, getTransitStatsByRoute } from '@/db/queries/transit';
import { resolveWardId } from './index';

export const queryTransit = tool({
  description: 'Query transit observations and delays by ward. Use when questions involve commuting, CTA, buses, trains, delays, or transit routes.',
  parameters: z.object({
    ward: z.string().describe('The ward name (e.g. downtown, midtown, riverside, suburbs, industrial) or numeric ID (1-50).'),
    dateFrom: z.string().describe('The start date in YYYY-MM-DD format (e.g., 2026-06-25).'),
    dateTo: z.string().optional().describe('The end date in YYYY-MM-DD format. Optional.'),
    route: z.string().optional().describe('Specific transit route to query for stats (e.g. "22 Clark"). Optional.')
  }),
  inputExamples: [
    { input: { ward: "downtown", dateFrom: "2026-07-04" } },
    { input: { ward: "downtown", dateFrom: "2026-07-01", dateTo: "2026-07-04", route: "22 Clark" } },
  ],
  execute: async ({ ward, dateFrom, route }) => {
    try {
      const wardId = resolveWardId(ward);
      const db = getDB();
      const sinceDate = dateFrom ? `${dateFrom} 00:00:00` : '2026-06-25 00:00:00';
      
      const observations = getTransitByWard(db, wardId, sinceDate);
      const delays = observations.filter(o => o.delay_minutes > 2);
      
      let routeStats = null;
      if (route) {
        routeStats = getTransitStatsByRoute(db, route, sinceDate);
      }

      return {
        success: true,
        ward: wardId,
        total_observations: observations.length,
        significant_delays: delays.length,
        delay_details: delays.map(d => ({
          route: d.route_id,
          delay: d.delay_minutes,
          time: d.observed_at
        })),
        routeStats
      };
    } catch (e: any) {
      throw new Error(`Tool execution failed: ${e.message}`);
    }
  }
});

import { tool } from 'ai';
import { z } from 'zod';
import { getDB } from '@/db';
import { getTransitByWard, getTransitStatsByRoute } from '@/db/queries/transit';
import { resolveWardId } from './utils';

export const queryTransit = tool({
  description: 'Query transit observations and delays by ward. Use when questions involve commuting, CTA, buses, trains, delays, or transit routes.',
  parameters: z.object({
    ward: z.string().optional().describe('The ward name (e.g. downtown) or numeric ID (1-50). Optional. If omitted, it will automatically check the user\'s home ward.'),
    dateFrom: z.string().optional().describe('The start date in YYYY-MM-DD format (e.g., 2026-06-25). Optional.'),
    dateTo: z.string().optional().describe('The end date in YYYY-MM-DD format. Optional.'),
    route: z.string().optional().describe('Specific transit route to query for stats (e.g. "22 Clark"). Optional.')
  }),
  execute: async ({ ward, dateFrom, route }: { ward?: string; dateFrom?: string; route?: string }) => {
    try {
      const db = getDB();
      let wardId = 5;
      if (ward && ward.toLowerCase() !== 'all') {
        try { wardId = resolveWardId(ward); } catch (e) { /* ignore */ }
      } else {
        const pref = db.prepare('SELECT home_ward FROM user_preferences LIMIT 1').get() as any;
        if (pref && pref.home_ward) wardId = parseInt(pref.home_ward, 10);
      }
      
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
} as any);

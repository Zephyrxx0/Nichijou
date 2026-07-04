import { tool } from 'ai';
import { z } from 'zod';
import { getDB } from '@/db';
import { getEnvironmentByWard } from '@/db/queries/environment';
import { resolveWardId } from './index';

export const queryEnvironment = tool({
  description: 'Query environment observations by ward, including Air Quality (AQI), PM2.5, PM10, and noise levels. Use for questions about air quality, alerts, or park safety.',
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
      
      const observations = getEnvironmentByWard(db, wardId, sinceDate);
      
      // Group by metric_type
      const metrics = {
        AQI: observations.filter(o => o.metric_type === 'AQI'),
        PM2_5: observations.filter(o => o.metric_type === 'PM2.5'),
        PM10: observations.filter(o => o.metric_type === 'PM10'),
        Noise: observations.filter(o => o.metric_type === 'noise_db'),
      };

      const hasAqiAlert = metrics.AQI.some(o => o.metric_value > 70);

      return {
        success: true,
        ward: wardId,
        hasAqiAlert,
        latestReadings: {
          AQI: metrics.AQI.length ? metrics.AQI[metrics.AQI.length - 1].metric_value : null,
          PM2_5: metrics.PM2_5.length ? metrics.PM2_5[metrics.PM2_5.length - 1].metric_value : null,
          PM10: metrics.PM10.length ? metrics.PM10[metrics.PM10.length - 1].metric_value : null,
          Noise: metrics.Noise.length ? metrics.Noise[metrics.Noise.length - 1].metric_value : null,
        }
      };
    } catch (e: any) {
      throw new Error(`Tool execution failed: ${e.message}`);
    }
  }
});

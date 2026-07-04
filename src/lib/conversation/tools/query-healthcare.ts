import { tool } from 'ai';
import { z } from 'zod';
import { getDB } from '@/db';
import { getHealthcareByWard } from '@/db/queries/healthcare';
import { resolveWardId } from './index';

export const queryHealthcare = tool({
  description: 'Query healthcare observations by ward. Returns clinic wait times, service availability, and facility types. Use when asked about clinics, hospitals, pharmacies, or healthcare wait times.',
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
      
      const observations = getHealthcareByWard(db, wardId, sinceDate);
      
      const facilities = Array.from(new Set(observations.map(o => o.facility_name)));
      
      const latestStatus = facilities.map(facility => {
        const obs = observations.filter(o => o.facility_name === facility);
        const latest = obs[obs.length - 1];
        return {
          facility,
          type: latest.facility_type,
          waitTime: latest.wait_time_minutes,
          available: latest.service_available === 1,
        };
      });

      const longWaits = latestStatus.filter(f => f.waitTime > 30);

      return {
        success: true,
        ward: wardId,
        facilityCount: facilities.length,
        longWaits: longWaits.length,
        status: latestStatus,
      };
    } catch (e: any) {
      throw new Error(`Tool execution failed: ${e.message}`);
    }
  }
});

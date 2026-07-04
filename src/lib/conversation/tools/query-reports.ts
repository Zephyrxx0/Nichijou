import { tool } from 'ai';
import { z } from 'zod';
import { getDB } from '@/db';
import { getReportsByWard } from '@/db/queries/reports';
import { resolveWardId } from './index';

export const queryReports = tool({
  description: 'Query citizen reports (e.g. 311 issues) by ward. Returns report types, statuses (Open/Closed), and resolution times. Use when asked about potholes, streetlights, or local issues.',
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
      
      const observations = getReportsByWard(db, wardId, sinceDate);
      
      const openReports = observations.filter(o => o.status === 'Open');
      const closedReports = observations.filter(o => o.status === 'Closed');

      // Group by report_type for open reports
      const openByType: Record<string, number> = {};
      for (const r of openReports) {
        openByType[r.report_type] = (openByType[r.report_type] || 0) + 1;
      }

      return {
        success: true,
        ward: wardId,
        totalReports: observations.length,
        openCount: openReports.length,
        closedCount: closedReports.length,
        openBreakdown: Object.entries(openByType).map(([type, count]) => ({ type, count })),
      };
    } catch (e: any) {
      throw new Error(`Tool execution failed: ${e.message}`);
    }
  }
});

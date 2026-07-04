import { queryTransit } from './query-transit';
import { queryEnvironment } from './query-environment';
import { queryHealthcare } from './query-healthcare';
import { queryCommunity } from './query-community';
import { queryReports } from './query-reports';
import { getPreferences } from './get-preferences';

export const WARD_NAME_MAP: Record<string, number> = {
  downtown: 3,
  midtown: 5,
  riverside: 7,
  suburbs: 12,
  industrial: 20,
};

export function resolveWardId(wardName: string): number {
  const lowerName = wardName.toLowerCase().trim();
  if (lowerName in WARD_NAME_MAP) {
    return WARD_NAME_MAP[lowerName];
  }
  
  const parsed = parseInt(lowerName, 10);
  if (!isNaN(parsed) && parsed >= 1 && parsed <= 50) {
    return parsed;
  }

  throw new Error(`Invalid ward: ${wardName}. Valid wards: downtown, midtown, riverside, suburbs, industrial, or numeric 1-50.`);
}

export function resolveWardName(wardId: number): string {
  for (const [name, id] of Object.entries(WARD_NAME_MAP)) {
    if (id === wardId) {
      return name;
    }
  }
  return String(wardId);
}

export const allTools = {
  queryTransit,
  queryEnvironment,
  queryHealthcare,
  queryCommunity,
  queryReports,
  getPreferences,
};

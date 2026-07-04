import { queryTransit } from './query-transit';
import { queryEnvironment } from './query-environment';
import { queryHealthcare } from './query-healthcare';
import { queryCommunity } from './query-community';
import { queryReports } from './query-reports';
import { getPreferences } from './get-preferences';

export * from './utils';

export const allTools = {
  queryTransit,
  queryEnvironment,
  queryHealthcare,
  queryCommunity,
  queryReports,
  getPreferences,
};

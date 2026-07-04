import { Domain } from '../components/daily/types';

export interface TransitObservation {
  id: number;
  observed_at: string;
  source_name: string;
  ward_id: number;
  value_numeric: number;
  route_id: string;
  delay_minutes: number;
  vehicle_id: string | null;
  stop_name: string | null;
}

export interface EnvironmentObservation {
  id: number;
  observed_at: string;
  source_name: string;
  ward_id: number;
  value_numeric: number;
  metric_type: string;
  metric_value: number;
  station_name: string | null;
}

export interface HealthcareObservation {
  id: number;
  observed_at: string;
  source_name: string;
  ward_id: number;
  value_numeric: number;
  facility_name: string;
  facility_type: string;
  wait_time_minutes: number;
  service_available: number;
}

export interface CommunityObservation {
  id: number;
  observed_at: string;
  source_name: string;
  ward_id: number;
  value_numeric: number;
  program_name: string;
  category: string;
  participant_count: number;
  capacity: number;
  status: string;
}

export interface ReportsObservation {
  id: number;
  observed_at: string;
  source_name: string;
  ward_id: number;
  value_numeric: number;
  report_type: string;
  status: string;
  resolution_hours: number;
  description: string | null;
}

export type ObservationRow =
  | TransitObservation
  | EnvironmentObservation
  | HealthcareObservation
  | CommunityObservation
  | ReportsObservation;

export interface UserPreferencesRow {
  home_ward: string;
  commute_corridor: string | null;
  household_signals: string;
  domain_interests: string;
  created_at: string;
}

export interface AnomalyRecord {
  id: number;
  domain: Domain;
  anomaly_type: string;
  description: string;
  detected_at: string;
  z_score: number | null;
  severity: string;
}

export interface CardRecord {
  id: number;
  generated_at: string;
  items_json: string;
  is_fallback: number;
  trigger_event?: string;
  created_at?: string;
}

export interface PlannerAggregate {
  id: number;
  ward_id: number;
  domain: Domain;
  metric_name: string;
  avg_value: number;
  sample_count: number;
  computed_at: string;
}

export interface ConversationThreadRow {
  id: string;
  created_at: string;
  updated_at: string;
  messages_json: string;
  last_question: string | null;
  last_answer: string | null;
  card_domain: string | null;
  card_insight: string | null;
}

import type { Severity } from './patient.model';

export interface Handover {
  patient: string;
  location: string;
  admission_reason: string;
  surgeries: string[];
  notes: string;
  recent_vitals_count: number;
  trend_summary: string;
  latest_alert_severity: Severity | null;
  latest_alert_summary: string | null;
}
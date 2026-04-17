import type { Severity } from './patient.model';

export interface Alert {
  id: string;
  patient_id: string;
  timestamp: string | null;
  severity: Severity;
  issues: string[];
  summary: string;
}
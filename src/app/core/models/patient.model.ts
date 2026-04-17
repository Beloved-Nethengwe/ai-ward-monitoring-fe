export interface Patient {
  id: string;
  name: string;
  surname: string;
  ward: string;
  bed: string;
  assigned_nurse: string;
  admission_reason: string;
  surgeries: string[];
  notes: string;
  created_at: string;
}

export type Severity = 'normal' | 'low' | 'medium' | 'high';

export interface PatientLatestStatus {
  patient: Patient;
  latest_vital: VitalReading | null;
  latest_alert: Alert | null;
  current_severity: Severity;
}

export interface CreatePatientPayload {
  name: string;
  surname: string;
  ward: string;
  bed: string;
  assigned_nurse: string;
  admission_reason: string;
  surgeries: string[];
  notes: string;
}

import type { VitalReading } from './vital.model';
import type { Alert } from './alert.model'; 
export interface VitalReading {
  patient_id: string;
  timestamp: string | null;
  heart_rate: number;
  respiratory_rate: number;
  temperature: number;
  systolic_bp: number;
  diastolic_bp: number;
  oxygen_saturation: number;
}
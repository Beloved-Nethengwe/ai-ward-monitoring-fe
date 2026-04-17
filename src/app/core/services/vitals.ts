import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { API_BASE_URL } from '../../environment/environment.development';
import { VitalReading } from '../models/vital.model';
import { Alert } from '../models/alert.model';
export interface SimulateResponse {
  vital: VitalReading;
  alert: Alert | null;
}
@Injectable({
  providedIn: 'root',
})
export class VitalsService {
   private readonly http = inject(HttpClient);

  getVitals(patientId: string): Observable<VitalReading[]> {
    return this.http.get<VitalReading[]>(`${API_BASE_URL}/vitals/${patientId}`);
  }

  getLatestVital(patientId: string): Observable<VitalReading> {
    return this.http.get<VitalReading>(
      `${API_BASE_URL}/vitals/${patientId}/latest`
    );
  }

  simulate(patientId: string, trend?: string): Observable<SimulateResponse> {
    return this.http.post<SimulateResponse>(
      `${API_BASE_URL}/vitals/${patientId}/simulate`,
      { trend: trend ?? null }
    );
  }
}

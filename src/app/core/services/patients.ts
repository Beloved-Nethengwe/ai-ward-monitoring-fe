import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { API_BASE_URL } from '../../environment/environment.development';
import { CreatePatientPayload, Patient, PatientLatestStatus } from '../models/patient.model';
@Injectable({
  providedIn: 'root',
})
export class PatientsService {
    private readonly http = inject(HttpClient);

  getPatients(): Observable<Patient[]> {
    return this.http.get<Patient[]>(`${API_BASE_URL}/patients`);
  }

  getPatient(id: string): Observable<Patient> {
    return this.http.get<Patient>(`${API_BASE_URL}/patients/${id}`);
  }

  getPatientStatuses(): Observable<PatientLatestStatus[]> {
    return this.http.get<PatientLatestStatus[]>(`${API_BASE_URL}/patients/status`);
  }

  getPatientStatus(id: string): Observable<PatientLatestStatus> {
    return this.http.get<PatientLatestStatus>(
      `${API_BASE_URL}/patients/${id}/status`
    );
  }

  createPatient(payload: CreatePatientPayload): Observable<Patient> {
    return this.http.post<Patient>(`${API_BASE_URL}/patients`, payload);
  }
}

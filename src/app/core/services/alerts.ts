import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../../environment/environment.development';
import { Alert } from '../models/alert.model';
@Injectable({
  providedIn: 'root',
})
export class AlertsService {
    private readonly http = inject(HttpClient);

  getAlerts(patientId?: string): Observable<Alert[]> {
    let params = new HttpParams();

    if (patientId) {
      params = params.set('patient_id', patientId);
    }

    return this.http.get<Alert[]>(`${API_BASE_URL}/alerts`, { params });
  }
}

import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../../environment/environment.development';
import { Handover } from '../models/handover.model';
@Injectable({
  providedIn: 'root',
})
export class HandoverService {
  private readonly http = inject(HttpClient);

  getHandover(patientId: string): Observable<Handover> {
    return this.http.get<Handover>(`${API_BASE_URL}/handover/${patientId}`);
  }
}

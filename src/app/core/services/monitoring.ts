import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, map } from 'rxjs';
import { API_BASE_URL } from '../../environment/environment.development';
export interface MonitoringSession {
  patient_id: string;
  active: boolean;
  trend: string | null;
  interval_seconds: number;
  started_at: string;
}

export interface StartMonitoringPayload {
  trend?: string | null;
  interval_seconds: number;
}
@Injectable({
  providedIn: 'root',
})
export class MonitoringService {
   private readonly http = inject(HttpClient);
  private readonly pollingIntervalSubject = new BehaviorSubject<number>(50000);
  readonly pollingInterval$ = this.pollingIntervalSubject.asObservable();

  getSessions(): Observable<MonitoringSession[]> {
    return this.http.get<MonitoringSession[]>(`${API_BASE_URL}/monitoring`);
  }

  getSessionForPatient(patientId: string): Observable<MonitoringSession | null> {
    return this.getSessions().pipe(
      map((sessions) => sessions.find((s) => s.patient_id === patientId) ?? null)
    );
  }

  start(
    patientId: string,
    payload: StartMonitoringPayload
  ): Observable<MonitoringSession> {
    return this.http.post<MonitoringSession>(
      `${API_BASE_URL}/monitoring/${patientId}/start`,
      payload
    );
  }

  stop(patientId: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${API_BASE_URL}/monitoring/${patientId}/stop`,
      {}
    );
  }

  updatePollingIntervalFromSessions(sessions: MonitoringSession[]): void {
    if (!sessions.length) {
      this.pollingIntervalSubject.next(50000);
      return;
    }

    const smallestIntervalSeconds = Math.min(
      ...sessions.map((session) => session.interval_seconds || 50)
    );

    this.pollingIntervalSubject.next(smallestIntervalSeconds * 1000);
  }

  setPollingIntervalFromSeconds(seconds: number | null | undefined): void {
    if (!seconds || seconds <= 0) {
      this.pollingIntervalSubject.next(50000);
      return;
    }

    this.pollingIntervalSubject.next(seconds * 1000);
  }

  resetPollingInterval(): void {
    this.pollingIntervalSubject.next(50000);
  }
}
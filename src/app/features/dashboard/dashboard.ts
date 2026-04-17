import { ChangeDetectionStrategy,DestroyRef, Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PatientLatestStatus } from '../../core/models/patient.model';
import { PatientsService } from '../../core/services/patients';
import {
  MonitoringService,
  MonitoringSession,
} from '../../core/services/monitoring';
import { startPolling } from '../../core/utils/polling.util';
import { AlertStateService } from '../../core/services/alert-state';
import { Alert } from '../../core/models/alert.model';
type TrendOption = 'infection' | 'respiratory' | 'bleeding' | 'recovery';
@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
  standalone:true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Dashboard implements OnInit{
private readonly patientsService = inject(PatientsService);
  private readonly monitoringService = inject(MonitoringService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly alertState = inject(AlertStateService);

  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly statuses = signal<PatientLatestStatus[]>([]);
  readonly lastUpdated = signal<string | null>(null);

  readonly sessions = signal<Record<string, MonitoringSession>>({});
  readonly actionLoading = signal<Record<string, boolean>>({});
  readonly selectedTrend = signal<Record<string, TrendOption>>({});
  readonly selectedInterval = signal<Record<string, number>>({});

  readonly trendOptions: TrendOption[] = [
    'infection',
    'respiratory',
    'bleeding',
    'recovery',
  ];

  ngOnInit(): void {
  startPolling(
    () => this.refreshAll(false),
    this.destroyRef,
    this.monitoringService.pollingInterval$
  );
}

  refreshAll(showLoader = true): void {
    this.loadStatuses(showLoader);
    this.loadSessions();
  }

  loadStatuses(showLoader = true): void {
    if (showLoader) {
      this.loading.set(true);
    }

    this.error.set(null);

    this.patientsService.getPatientStatuses().subscribe({
      next: (response) => {
        this.statuses.set(response);

        const currentTrends = { ...this.selectedTrend() };
        const currentIntervals = { ...this.selectedInterval() };

        for (const status of response) {
          if (!currentTrends[status.patient.id]) {
            currentTrends[status.patient.id] = 'infection';
          }

          if (!currentIntervals[status.patient.id]) {
            currentIntervals[status.patient.id] = 5;
          }
        }

        this.selectedTrend.set(currentTrends);
        this.selectedInterval.set(currentIntervals);
        this.lastUpdated.set(new Date().toLocaleTimeString());
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Failed to load patient dashboard.');
        this.loading.set(false);
      },
    });
  }

  loadSessions(): void {
  this.monitoringService.getSessions().subscribe({
    next: (response) => {
      const sessionMap: Record<string, MonitoringSession> = {};

      for (const session of response) {
        sessionMap[session.patient_id] = session;
      }

      this.sessions.set(sessionMap);
      this.monitoringService.updatePollingIntervalFromSessions(response);
    },
    error: () => {
      this.error.set('Failed to load monitoring sessions.');
    },
  });
}

  manualRefresh(): void {
    this.refreshAll(true);
  }

  isMonitoring(patientId: string): boolean {
    return !!this.sessions()[patientId];
  }

  getMonitoringSession(patientId: string): MonitoringSession | null {
    return this.sessions()[patientId] ?? null;
  }

  setTrend(patientId: string, trend: string): void {
    if (
      trend === 'infection' ||
      trend === 'respiratory' ||
      trend === 'bleeding' ||
      trend === 'recovery'
    ) {
      this.selectedTrend.set({
        ...this.selectedTrend(),
        [patientId]: trend,
      });
    }
  }

  setInterval(patientId: string, value: string): void {
    const parsed = Number(value);

    this.selectedInterval.set({
      ...this.selectedInterval(),
      [patientId]: Number.isNaN(parsed) ? 5 : parsed,
    });
  }

  startMonitoring(patientId: string): void {
  const trend = this.selectedTrend()[patientId] ?? 'infection';
  const interval_seconds = this.selectedInterval()[patientId] ?? 5;

  this.setActionLoading(patientId, true);

  this.monitoringService
    .start(patientId, {
      trend,
      interval_seconds,
    })
    .subscribe({
      next: (session) => {
        this.sessions.set({
          ...this.sessions(),
          [patientId]: session,
        });

        this.monitoringService.setPollingIntervalFromSeconds(session.interval_seconds);
        this.setActionLoading(patientId, false);
      },
      error: () => {
        this.error.set(`Failed to start monitoring for ${patientId}.`);
        this.setActionLoading(patientId, false);
      },
    });
}

  stopMonitoring(patientId: string): void {
  this.setActionLoading(patientId, true);

  this.monitoringService.stop(patientId).subscribe({
    next: () => {
      const updated = { ...this.sessions() };
      delete updated[patientId];
      this.sessions.set(updated);

      this.monitoringService.updatePollingIntervalFromSessions(
        Object.values(updated)
      );

      this.setActionLoading(patientId, false);
    },
    error: () => {
      this.error.set(`Failed to stop monitoring for ${patientId}.`);
      this.setActionLoading(patientId, false);
    },
  });
}

  private setActionLoading(patientId: string, value: boolean): void {
    this.actionLoading.set({
      ...this.actionLoading(),
      [patientId]: value,
    });
  }

  isActionLoading(patientId: string): boolean {
    return !!this.actionLoading()[patientId];
  }

  getTopAlerts(): Alert[] {
  return this.alertState.alerts().slice(0, 5);
}
}

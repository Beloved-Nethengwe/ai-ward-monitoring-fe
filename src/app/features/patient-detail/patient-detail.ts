import { ChangeDetectionStrategy,DestroyRef, Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';

import { PatientLatestStatus } from '../../core/models/patient.model';
import { VitalReading } from '../../core/models/vital.model';
import { Alert } from '../../core/models/alert.model';
import { VitalsService } from '../../core/services/vitals';
import { AlertsService } from '../../core/services/alerts';
import { PatientsService } from '../../core/services/patients';
import {
  MonitoringService,
  MonitoringSession,
} from '../../core/services/monitoring';
import { startPolling } from '../../core/utils/polling.util';
import { formatBackendDateToSast } from '../../core/utils/date.util';
type TrendOption = 'infection' | 'respiratory' | 'bleeding' | 'recovery';
@Component({
  selector: 'app-patient-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './patient-detail.html',
  styleUrl: './patient-detail.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PatientDetail implements OnInit {
 private readonly route = inject(ActivatedRoute);
  private readonly patientsService = inject(PatientsService);
  private readonly vitalsService = inject(VitalsService);
  private readonly alertsService = inject(AlertsService);
  private readonly monitoringService = inject(MonitoringService);
  private readonly destroyRef = inject(DestroyRef);

  readonly patientStatus = signal<PatientLatestStatus | null>(null);
  readonly vitals = signal<VitalReading[]>([]);
  readonly alerts = signal<Alert[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly lastUpdated = signal<string | null>(null);

  readonly monitoringSession = signal<MonitoringSession | null>(null);
  readonly actionLoading = signal(false);
  readonly selectedTrend = signal<TrendOption>('infection');
  readonly selectedInterval = signal<number>(5);
  readonly formatBackendDateToSast = formatBackendDateToSast;
  readonly trendOptions: TrendOption[] = [
    'infection',
    'respiratory',
    'bleeding',
    'recovery',
  ];

  private patientId: string | null = null;

  ngOnInit(): void {
    this.patientId = this.route.snapshot.paramMap.get('id');

    if (!this.patientId) {
      this.error.set('Missing patient ID.');
      return;
    }

    startPolling(
      () => this.loadPage(false),
      this.destroyRef,
      this.monitoringService.pollingInterval$
    );
  }

  getPollingMs(): number {
    const session = this.monitoringSession();

    if (!session) {
      return 50000;
    }

    return session.interval_seconds * 1000;
  }

  loadPage(showLoader = true): void {
    if (!this.patientId) {
      return;
    }

    if (showLoader) {
      this.loading.set(true);
    }

    this.error.set(null);

    this.patientsService.getPatientStatus(this.patientId).subscribe({
      next: (status) => this.patientStatus.set(status),
      error: () => this.error.set('Failed to load patient status.'),
    });

    this.vitalsService.getVitals(this.patientId).subscribe({
      next: (response) => this.vitals.set(response.reverse()),
      error: () => this.error.set('Failed to load vitals.'),
    });

    this.alertsService.getAlerts(this.patientId).subscribe({
      next: (response) => this.alerts.set(response.reverse()),
      error: () => this.error.set('Failed to load alerts.'),
    });

    this.monitoringService.getSessionForPatient(this.patientId).subscribe({
  next: (session) => {
    this.monitoringSession.set(session);

    if (session?.trend) {
      if (
        session.trend === 'infection' ||
        session.trend === 'respiratory' ||
        session.trend === 'bleeding' ||
        session.trend === 'recovery'
      ) {
        this.selectedTrend.set(session.trend);
      }
    }

    if (session?.interval_seconds) {
      this.selectedInterval.set(session.interval_seconds);
      this.monitoringService.setPollingIntervalFromSeconds(session.interval_seconds);
    } else {
      this.monitoringService.resetPollingInterval();
    }

    this.lastUpdated.set(new Date().toLocaleTimeString());
    this.loading.set(false);
  },
  error: () => {
    this.error.set('Failed to load monitoring session.');
    this.loading.set(false);
  },
});
  }

  manualRefresh(): void {
    this.loadPage(true);
  }

  setTrend(value: string): void {
    if (
      value === 'infection' ||
      value === 'respiratory' ||
      value === 'bleeding' ||
      value === 'recovery'
    ) {
      this.selectedTrend.set(value);
    }
  }

  setInterval(value: string): void {
    const parsed = Number(value);
    this.selectedInterval.set(Number.isNaN(parsed) ? 5 : parsed);
  }

  startMonitoring(): void {
  if (!this.patientId) {
    return;
  }

  this.actionLoading.set(true);

  this.monitoringService
    .start(this.patientId, {
      trend: this.selectedTrend(),
      interval_seconds: this.selectedInterval(),
    })
    .subscribe({
      next: (session) => {
        this.monitoringSession.set(session);
        this.monitoringService.setPollingIntervalFromSeconds(session.interval_seconds);
        this.actionLoading.set(false);
      },
      error: () => {
        this.error.set('Failed to start monitoring.');
        this.actionLoading.set(false);
      },
    });
}

  stopMonitoring(): void {
  if (!this.patientId) {
    return;
  }

  this.actionLoading.set(true);

  this.monitoringService.stop(this.patientId).subscribe({
    next: () => {
      this.monitoringSession.set(null);
      this.monitoringService.resetPollingInterval();
      this.actionLoading.set(false);
    },
    error: () => {
      this.error.set('Failed to stop monitoring.');
      this.actionLoading.set(false);
    },
  });
}
}

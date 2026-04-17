import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { interval } from 'rxjs';

import { Alert } from '../models/alert.model';
import { AlertsService } from './alerts';
import { startPolling } from '../utils/polling.util';
import { MonitoringService } from './monitoring';

@Injectable({
  providedIn: 'root',
})
export class AlertStateService {
 private readonly alertsService = inject(AlertsService);
  private readonly monitoringService = inject(MonitoringService);
  private readonly destroyRef = inject(DestroyRef);

  readonly alerts = signal<Alert[]>([]);
  readonly unseenCount = signal(0);
  readonly latestToastAlert = signal<Alert | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly lastUpdated = signal<string | null>(null);

  private knownAlertIds = new Set<string>();
  private hasInitialized = false;

  constructor() {
    startPolling(
      () => this.refresh(false),
      this.destroyRef,
      this.monitoringService.pollingInterval$
    );
  }

  refresh(showLoader = true): void {
    if (showLoader) {
      this.loading.set(true);
    }

    this.error.set(null);

    this.alertsService.getAlerts().subscribe({
      next: (response) => {
        const sorted = [...response].sort((a, b) => {
          const severityRank =
            this.getSeverityRank(b.severity) - this.getSeverityRank(a.severity);

          if (severityRank !== 0) {
            return severityRank;
          }

          return (
            new Date(b.timestamp ?? '').getTime() -
            new Date(a.timestamp ?? '').getTime()
          );
        });

        this.alerts.set(sorted);
        this.lastUpdated.set(new Date().toLocaleTimeString());
        this.loading.set(false);

        if (!this.hasInitialized) {
          for (const alert of sorted) {
            this.knownAlertIds.add(alert.id);
          }
          this.hasInitialized = true;
          return;
        }

        const newAlerts = sorted.filter((alert) => !this.knownAlertIds.has(alert.id));

        if (newAlerts.length > 0) {
          for (const alert of newAlerts) {
            this.knownAlertIds.add(alert.id);
          }

          this.unseenCount.set(this.unseenCount() + newAlerts.length);
          this.latestToastAlert.set(newAlerts[0]);
        }
      },
      error: () => {
        this.error.set('Failed to load alerts.');
        this.loading.set(false);
      },
    });
  }

  markAlertsAsSeen(): void {
    this.unseenCount.set(0);
    this.latestToastAlert.set(null);
  }

  dismissToast(): void {
    this.latestToastAlert.set(null);
  }

  private getSeverityRank(severity: string): number {
    switch (severity) {
      case 'high':
        return 3;
      case 'medium':
        return 2;
      case 'low':
        return 1;
      default:
        return 0;
    }
  }
}

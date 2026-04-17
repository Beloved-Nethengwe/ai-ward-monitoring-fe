import { ChangeDetectionStrategy,DestroyRef, Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Alert } from '../../core/models/alert.model';
import { AlertsService } from '../../core/services/alerts';
import { startPolling } from '../../core/utils/polling.util';
import { formatBackendDateToSast } from '../../core/utils/date.util';
import { AlertStateService } from '../../core/services/alert-state';
import { MonitoringService } from '../../core/services/monitoring';

@Component({
  selector: 'app-alerts',
  imports: [CommonModule],
  templateUrl: './alerts.html',
  styleUrl: './alerts.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Alerts implements OnInit {
 readonly alertState = inject(AlertStateService);
  readonly formatBackendDateToSast = formatBackendDateToSast;

  ngOnInit(): void {
    this.alertState.markAlertsAsSeen();
    this.alertState.refresh(true);
  }

  manualRefresh(): void {
    this.alertState.refresh(true);
    this.alertState.markAlertsAsSeen();
  }
}

import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';

import { Handover } from '../../core/models/handover.model';
import { HandoverService } from '../../core/services/handover';


@Component({
  selector: 'app-handover',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './handover.html',
  styleUrl: './handover.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HandoverComponent {
 private readonly route = inject(ActivatedRoute);
  private readonly handoverService = inject(HandoverService);

  readonly handover = signal<Handover | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    const patientId = this.route.snapshot.paramMap.get('id');

    if (!patientId) {
      this.error.set('Missing patient ID.');
      return;
    }

    this.loadHandover(patientId);
  }

  loadHandover(patientId: string): void {
    this.loading.set(true);
    this.error.set(null);

    this.handoverService.getHandover(patientId).subscribe({
      next: (response) => {
        this.handover.set(response);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Failed to load handover.');
        this.loading.set(false);
      },
    });
  }
}

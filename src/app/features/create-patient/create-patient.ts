import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormArray,
  FormBuilder,
  FormControl,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CreatePatientPayload  } from '../../core/models/patient.model'
import {
  PatientsService,
} from '../../core/services/patients';

@Component({
  selector: 'app-create-patient',
  imports: [CommonModule,ReactiveFormsModule,RouterLink],
  templateUrl: './create-patient.html',
  styleUrl: './create-patient.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreatePatient {
private readonly fb = inject(FormBuilder);
  private readonly patientsService = inject(PatientsService);
  private readonly router = inject(Router);

  readonly saving = signal(false);
  readonly error = signal<string | null>(null);
  readonly success = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
  name: ['', [Validators.required]],
  surname: ['', [Validators.required]],
  ward: ['', [Validators.required]],
  bed: ['', [Validators.required]],
  assigned_nurse: ['', [Validators.required]],
  admission_reason: ['', [Validators.required]],
  notes: [''],
  surgeries: this.fb.array<FormControl<string>>([]),
});

  get surgeries(): FormArray<FormControl<string>> {
  return this.form.controls.surgeries;
}

addSurgery(value = ''): void {
  this.surgeries.push(this.fb.nonNullable.control(value));
}

removeSurgery(index: number): void {
  this.surgeries.removeAt(index);
}

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.error.set(null);
    this.success.set(null);

    const formValue = this.form.getRawValue();

const payload: CreatePatientPayload = {
  name: formValue.name.trim(),
  surname: formValue.surname.trim(),
  ward: formValue.ward.trim(),
  bed: formValue.bed.trim(),
  assigned_nurse: formValue.assigned_nurse.trim(),
  admission_reason: formValue.admission_reason.trim(),
  notes: formValue.notes.trim(),
  surgeries: formValue.surgeries
    .map((item) => item.trim())
    .filter((item) => item.length > 0),
};

    this.patientsService.createPatient(payload).subscribe({
      next: (patient) => {
        this.success.set('Patient created successfully.');
        this.saving.set(false);
        this.router.navigate(['/patients', patient.id]);
      },
      error: () => {
        this.error.set('Failed to create patient.');
        this.saving.set(false);
      },
    });
  }
}

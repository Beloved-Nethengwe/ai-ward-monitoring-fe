import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/dashboard/dashboard').then(
        (m) => m.Dashboard
      ),
  },
  {
    path: 'patients/new',
    loadComponent: () =>
      import('./features/create-patient/create-patient').then(
        (m) => m.CreatePatient
      ),
  },
  {
    path: 'patients/:id',
    loadComponent: () =>
      import('./features/patient-detail/patient-detail').then(
        (m) => m.PatientDetail
      ),
  },
  {
    path: 'alerts',
    loadComponent: () =>
      import('./features/alerts/alerts').then(
        (m) => m.Alerts
      ),
  },
  {
    path: 'handover/:id',
    loadComponent: () =>
      import('./features/handover/handover').then(
        (m) => m.HandoverComponent
      ),
  },
];
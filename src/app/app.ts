import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet,RouterLink } from '@angular/router';
import { AlertStateService } from './core/services/alert-state';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink,CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class App {
   readonly alertState = inject(AlertStateService);

  dismissToast(): void {
    this.alertState.dismissToast();
  }
}

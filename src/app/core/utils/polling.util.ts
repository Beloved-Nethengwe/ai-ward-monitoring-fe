import { DestroyRef } from '@angular/core';
import { Observable, Subscription, timer } from 'rxjs';
import { switchMap } from 'rxjs/operators';

export function startPolling(
  callback: () => void,
  destroyRef: DestroyRef,
  intervalSource$: Observable<number>
): Subscription {
  callback();

  const subscription = intervalSource$
    .pipe(switchMap((everyMs) => timer(everyMs, everyMs)))
    .subscribe(() => {
      callback();
    });

  destroyRef.onDestroy(() => {
    subscription.unsubscribe();
  });

  return subscription;
}
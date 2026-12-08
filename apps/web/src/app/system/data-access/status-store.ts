import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { SystemStatus, systemStatusSchema } from '@app/contracts';
import { firstValueFrom, timeout } from 'rxjs';

export type StatusState =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'success'; status: SystemStatus }
  | { kind: 'error' };

// Free hosting can take about a minute to wake up (ADR-0003).
const TIMEOUT_MS = 90_000;

@Injectable()
export class StatusStore {
  private readonly http = inject(HttpClient);
  private readonly _state = signal<StatusState>({ kind: 'idle' });

  readonly state = this._state.asReadonly();
  readonly isLoading = computed(() => this._state().kind === 'loading');

  async load(): Promise<void> {
    if (this.isLoading()) return;
    this._state.set({ kind: 'loading' });
    try {
      const body = await firstValueFrom(
        this.http.get<unknown>('/api/status').pipe(timeout(TIMEOUT_MS)),
      );
      this._state.set({ kind: 'success', status: systemStatusSchema.parse(body) });
    } catch {
      this._state.set({ kind: 'error' });
    }
  }
}

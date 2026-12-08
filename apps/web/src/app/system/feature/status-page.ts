import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { StatusStore } from '../data-access/status-store';
import { StatusSummary } from '../ui/status-summary';

/** Proves that browser, API and database work together. The visit list replaces it as home page. */
@Component({
  selector: 'app-status-page',
  imports: [StatusSummary],
  providers: [StatusStore],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './status-page.html',
  styleUrl: './status-page.css',
})
export class StatusPage {
  protected readonly store = inject(StatusStore);

  constructor() {
    void this.store.load();
  }
}

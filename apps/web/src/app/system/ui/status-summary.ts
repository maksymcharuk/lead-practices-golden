import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { SystemStatus } from '@app/contracts';

@Component({
  selector: 'app-status-summary',
  imports: [DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (status().database === 'up') {
      <p i18n="@@status.up">The API and the database are working.</p>
    } @else {
      <p i18n="@@status.databaseDown">The API is working, but it cannot reach the database.</p>
    }
    <p class="checked" i18n="@@status.checkedAt">
      Checked at {{ status().checkedAt | date: 'mediumTime' }}
    </p>
  `,
  styles: `
    .checked {
      color: var(--color-text-muted);
    }
  `,
})
export class StatusSummary {
  readonly status = input.required<SystemStatus>();
}

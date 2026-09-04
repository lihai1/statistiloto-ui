import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePickerModule } from 'primeng/datepicker';
import { ArchiveWindowService } from '../../services/archive-window.service';
import { TranslatePipe } from '../../pipes/translate.pipe';

/**
 * Shared archive date-range control. Bound to the ArchiveWindowService
 * so all features share one window.
 *
 * Uses PrimeNG DatePicker for a richer UX (calendar popup, icon, clear
 * button, keyboard navigation) than a bare native `<input type="date">`.
 * `dataType="string"` + `dateFormat="yy-mm-dd"` keeps the ngModel value
 * as a `YYYY-MM-DD` string — the exact format the API expects — so no
 * Date↔string conversion is needed.
 */
@Component({
  selector: 'app-archive-window',
  standalone: true,
  imports: [FormsModule, DatePickerModule, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="archive-window">
      <div class="form-row">
        <label for="archive-from">{{ 'archive.from' | translate }}</label>
        <p-datepicker
          inputId="archive-from"
          [ngModel]="archive.from()"
          (ngModelChange)="archive.setFrom($event)"
          dataType="string"
          dateFormat="yy-mm-dd"
          [showIcon]="true"
          icon="pi pi-calendar"
          [showClear]="true"
          [showButtonBar]="true"
          appendTo="body"
        />
      </div>
      <div class="form-row">
        <label for="archive-to">{{ 'archive.to' | translate }}</label>
        <p-datepicker
          inputId="archive-to"
          [ngModel]="archive.to()"
          (ngModelChange)="archive.setTo($event)"
          dataType="string"
          dateFormat="yy-mm-dd"
          [showIcon]="true"
          icon="pi pi-calendar"
          [showClear]="true"
          [showButtonBar]="true"
          appendTo="body"
        />
      </div>
    </div>
  `,
  styles: [`
    .archive-window {
      display: flex;
      gap: 16px;
      flex-wrap: wrap;
    }
    .form-row {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .form-row label {
      font-size: 13px;
      color: var(--text-secondary);
    }
  `],
})
export class ArchiveWindowComponent {
  protected archive = inject(ArchiveWindowService);
}

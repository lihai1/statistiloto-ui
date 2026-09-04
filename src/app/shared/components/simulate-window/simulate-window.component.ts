import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePickerModule } from 'primeng/datepicker';
import { TranslatePipe } from '../../pipes/translate.pipe';

/**
 * Local backtest date-range picker for the Simulate tab.
 *
 * Unlike {@link ArchiveWindowComponent}, this is NOT bound to the shared
 * ArchiveWindowService — it holds its own `from`/`to` state and emits
 * changes via `(fromChange)` / `(toChange)`. This keeps the simulate
 * window independent of the global archive window.
 *
 * Uses PrimeNG DatePicker (`dataType="string"`, `dateFormat="yy-mm-dd"`)
 * so the emitted values are `YYYY-MM-DD` strings ready for the API.
 */
@Component({
  selector: 'app-simulate-window',
  standalone: true,
  imports: [FormsModule, DatePickerModule, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="simulate-window">
      <div class="form-row">
        <label for="sim-from">{{ 'simulate.backtestFrom' | translate }}</label>
        <p-datepicker
          inputId="sim-from"
          [ngModel]="from()"
          (ngModelChange)="onFromChange($event)"
          dataType="string"
          dateFormat="yy-mm-dd"
          [showIcon]="true"
          icon="pi pi-calendar"
          [showClear]="true"
          [showButtonBar]="true"
          [maxDate]="maxDate"
          appendTo="body"
        />
      </div>
      <div class="form-row">
        <label for="sim-to">{{ 'simulate.backtestTo' | translate }}</label>
        <p-datepicker
          inputId="sim-to"
          [ngModel]="to()"
          (ngModelChange)="onToChange($event)"
          dataType="string"
          dateFormat="yy-mm-dd"
          [showIcon]="true"
          icon="pi pi-calendar"
          [showClear]="true"
          [showButtonBar]="true"
          [maxDate]="maxDate"
          appendTo="body"
        />
      </div>
    </div>
  `,
  styles: [`
    .simulate-window {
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
export class SimulateWindowComponent {
  /** Current backtest "from" date as YYYY-MM-DD. */
  readonly from = signal<string>('');
  /** Current backtest "to" date as YYYY-MM-DD. */
  readonly to = signal<string>('');

  /** Upper bound for both pickers (defaults to today). */
  readonly maxDate = new Date();

  @Input() set fromValue(v: string) { this.from.set(v ?? ''); }
  @Input() set toValue(v: string) { this.to.set(v ?? ''); }

  @Output() fromChange = new EventEmitter<string>();
  @Output() toChange = new EventEmitter<string>();

  onFromChange(value: string): void {
    this.from.set(value ?? '');
    this.fromChange.emit(value ?? '');
  }

  onToChange(value: string): void {
    this.to.set(value ?? '');
    this.toChange.emit(value ?? '');
  }
}

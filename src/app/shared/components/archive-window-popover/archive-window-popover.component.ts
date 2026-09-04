import { ChangeDetectionStrategy, Component, ElementRef, HostListener, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePickerModule } from 'primeng/datepicker';
import { ArchiveWindowService } from '../../services/archive-window.service';
import { LanguageService } from '../../../core/i18n/language.service';
import { TranslatePipe } from '../../pipes/translate.pipe';

/**
 * Compact archive-range chip for the app header. Displays the current
 * range and opens a small popover with two PrimeNG DatePickers bound to
 * the shared {@link ArchiveWindowService}.
 *
 * Clicking the chip toggles the popover; clicking outside closes it.
 */
@Component({
  selector: 'app-archive-window-popover',
  standalone: true,
  imports: [FormsModule, DatePickerModule, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="archive-chip-wrap" #root>
      <button
        type="button"
        class="archive-chip"
        (click)="toggle()"
        [class.open]="open()"
        [attr.aria-label]="'archive.openPopover' | translate"
        [title]="'archive.title' | translate"
      >
        <i class="pi pi-calendar"></i>
        <span class="chip-text">{{ archive.from() }} — {{ archive.to() }}</span>
        <i class="pi" [class.pi-chevron-down]="!open()" [class.pi-chevron-up]="open()"></i>
      </button>

      @if (open()) {
        <div class="archive-popover" (click)="$event.stopPropagation()">
          <div class="popover-header">{{ 'archive.title' | translate }}</div>
          <div class="popover-body">
            <div class="form-row">
              <label for="pop-archive-from">{{ 'archive.from' | translate }}</label>
              <p-datepicker
                inputId="pop-archive-from"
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
              <label for="pop-archive-to">{{ 'archive.to' | translate }}</label>
              <p-datepicker
                inputId="pop-archive-to"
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
          <div class="popover-footer">
            <button type="button" class="secondary" (click)="close()">{{ 'archive.apply' | translate }}</button>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .archive-chip-wrap {
      position: relative;
      display: inline-flex;
      align-items: center;
    }
    .archive-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      border: 1px solid var(--border);
      border-radius: 20px;
      background: var(--card-bg);
      color: var(--text);
      font-size: 13px;
      cursor: pointer;
      transition: border-color 0.15s, background 0.15s;
      white-space: nowrap;
    }
    .archive-chip:hover { border-color: var(--primary); }
    .archive-chip.open {
      border-color: var(--primary);
      background: rgba(25, 118, 210, 0.08);
    }
    .archive-chip .pi-calendar { color: var(--primary); font-size: 14px; }
    .chip-text { font-variant-numeric: tabular-nums; }
    .archive-popover {
      position: absolute;
      top: calc(100% + 8px);
      inset-inline-end: 0;
      min-width: 280px;
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: 10px;
      box-shadow: 0 6px 24px rgba(0, 0, 0, 0.15);
      z-index: 300;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .popover-header {
      font-size: 14px;
      font-weight: 600;
      color: var(--text);
    }
    .popover-body {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .form-row {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .form-row label {
      font-size: 12px;
      color: var(--text-secondary);
    }
    .popover-footer {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
    }
    .popover-footer .secondary {
      padding: 6px 16px;
      font-size: 13px;
    }
    @media (max-width: 768px) {
      .chip-text { display: none; }
      .archive-popover {
        inset-inline-end: auto;
        inset-inline-start: 0;
        min-width: 260px;
      }
    }
  `],
})
export class ArchiveWindowPopoverComponent {
  protected archive = inject(ArchiveWindowService);
  protected lang = inject(LanguageService);
  private root = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly open = signal(false);

  toggle(): void {
    this.open.update((v) => !v);
  }

  close(): void {
    this.open.set(false);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.open()) return;
    if (!this.root.nativeElement.contains(event.target as Node)) {
      this.close();
    }
  }
}

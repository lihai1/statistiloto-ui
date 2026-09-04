import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ArchiveWindowService } from '../../services/archive-window.service';
import { TranslatePipe } from '../../pipes/translate.pipe';

/**
 * Read-only summary of the global archive window, shown on computation
 * tabs (generate, statistics, analyze) instead of an inline editable
 * datepicker. The archive range is a global setting edited via the
 * header popover ({@link ArchiveWindowPopoverComponent}); this component
 * only displays it.
 */
@Component({
  selector: 'app-archive-summary',
  standalone: true,
  imports: [TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="archive-summary">
      <i class="pi pi-calendar"></i>
      <span>{{ 'archive.summary' | translate: { from: archive.from(), to: archive.to() } }}</span>
    </div>
  `,
  styles: [`
    .archive-summary {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 12px;
      margin: 12px 0;
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: 6px;
      font-size: 13px;
      color: var(--text-secondary);
    }
    .archive-summary .pi-calendar {
      color: var(--primary);
      font-size: 14px;
    }
  `],
})
export class ArchiveSummaryComponent {
  protected archive = inject(ArchiveWindowService);
}

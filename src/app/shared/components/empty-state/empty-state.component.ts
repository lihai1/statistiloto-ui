import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslatePipe } from '../../pipes/translate.pipe';

/**
 * Reusable empty-state with an icon, message, and optional CTA button.
 * Used across all feature pages for consistent UX.
 */
@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="empty-state">
      <div class="empty-icon">
        <i class="pi {{ icon }}"></i>
      </div>
      <p class="empty-message">{{ messageKey | translate }}</p>
      @if (ctaKey) {
        <button class="primary empty-cta" (click)="ctaClick.emit()">{{ ctaKey | translate }}</button>
      }
    </div>
  `,
  styles: [`
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 48px 24px;
      text-align: center;
    }
    .empty-icon {
      font-size: 48px;
      color: var(--text-secondary);
      opacity: 0.4;
      margin-bottom: 16px;
    }
    .empty-message {
      color: var(--text-secondary);
      font-size: 16px;
      margin: 0 0 20px;
    }
    .empty-cta {
      padding: 10px 24px;
      font-size: 15px;
    }
  `],
})
export class EmptyStateComponent {
  @Input({ required: true }) messageKey!: string;
  @Input() icon = 'pi-inbox';
  @Input() ctaKey?: string;
  @Output() ctaClick = new EventEmitter<void>();
}

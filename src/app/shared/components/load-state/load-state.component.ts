import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { TranslatePipe } from '../../pipes/translate.pipe';

/**
 * Reusable load-state wrapper that shows skeleton loaders while loading,
 * an error state with retry button on error, an empty state, or the
 * projected content. Centralizes the loading/error/empty/content pattern.
 *
 * Uses internal signals that are updated via ngOnChanges to keep the
 * template reactive with OnPush change detection.
 *
 * Usage:
 * ```html
 * <app-load-state
 *   [loading]="loading()"
 *   [error]="error()"
 *   [empty]="allEmpty()"
 *   [emptyKey]="'empty.saved'"
 *   [emptyCtaKey]="'empty.savedCta'"
 *   [emptyIcon]="'pi-bookmark'"
 *   (retry)="load()"
 *   (emptyCta)="navigateToGenerate()"
 * >
 *   <!-- content here -->
 * </app-load-state>
 * ```
 */
@Component({
  selector: 'app-load-state',
  standalone: true,
  imports: [TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (isLoading()) {
      <div class="load-skeleton">
        <div class="skeleton-line"></div>
        <div class="skeleton-line short"></div>
        <div class="skeleton-block"></div>
        <div class="skeleton-line"></div>
        <div class="skeleton-line short"></div>
      </div>
    } @else if (hasError()) {
      <div class="load-error">
        <i class="pi pi-exclamation-triangle"></i>
        <p>{{ errorMsg() }}</p>
        <button class="secondary" (click)="retry.emit()">
          <i class="pi pi-refresh"></i> {{ 'common.retry' | translate }}
        </button>
      </div>
    } @else if (isEmpty()) {
      <div class="load-empty">
        <div class="empty-icon"><i class="pi {{ emptyIcon }}"></i></div>
        <p>{{ emptyKey | translate }}</p>
        @if (emptyCtaKey) {
          <button class="primary" (click)="emptyCta.emit()">{{ emptyCtaKey | translate }}</button>
        }
      </div>
    } @else {
      <ng-content />
    }
  `,
  styles: [`
    /* Skeleton */
    .load-skeleton { padding: 20px 0; display: flex; flex-direction: column; gap: 12px; }
    .skeleton-line {
      height: 16px;
      background: linear-gradient(90deg, var(--border) 25%, var(--bg) 50%, var(--border) 75%);
      background-size: 200% 100%;
      border-radius: 4px;
      animation: shimmer 1.5s infinite;
    }
    .skeleton-line.short { width: 60%; }
    .skeleton-block {
      height: 120px;
      background: linear-gradient(90deg, var(--border) 25%, var(--bg) 50%, var(--border) 75%);
      background-size: 200% 100%;
      border-radius: 8px;
      animation: shimmer 1.5s infinite;
    }
    @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }

    /* Error */
    .load-error {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 40px 24px;
      text-align: center;
      gap: 12px;
    }
    .load-error i { font-size: 36px; color: var(--danger); }
    .load-error p { color: var(--text-secondary); margin: 0; }
    .load-error button { display: flex; align-items: center; gap: 6px; }

    /* Empty */
    .load-empty {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 48px 24px;
      text-align: center;
      gap: 16px;
    }
    .load-empty .empty-icon { font-size: 48px; color: var(--text-secondary); opacity: 0.4; }
    .load-empty p { color: var(--text-secondary); font-size: 16px; margin: 0; }
    .load-empty button { padding: 10px 24px; font-size: 15px; }
  `],
})
export class LoadStateComponent {
  private _loading = signal(false);
  private _error = signal<string | null>(null);
  private _empty = signal(false);

  @Input() set loading(v: boolean) { this._loading.set(v); }
  @Input() set error(v: string | null) { this._error.set(v); }
  @Input() set empty(v: boolean) { this._empty.set(v); }
  @Input() emptyKey = 'empty.saved';
  @Input() emptyCtaKey?: string;
  @Input() emptyIcon = 'pi-inbox';

  isLoading = this._loading.asReadonly();
  hasError = this._error.asReadonly();
  errorMsg = this._error.asReadonly();
  isEmpty = this._empty.asReadonly();

  @Output() retry = new EventEmitter<void>();
  @Output() emptyCta = new EventEmitter<void>();
}

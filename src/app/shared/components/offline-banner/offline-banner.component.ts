import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TranslatePipe } from '../../pipes/translate.pipe';

/**
 * Sticky offline banner shown when navigator.onLine is false.
 */
@Component({
  selector: 'app-offline-banner',
  standalone: true,
  imports: [TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (offline()) {
      <div class="offline-banner" role="alert" aria-live="assertive">
        <i class="pi pi-wifi-slash"></i>
        <span>{{ 'common.offline' | translate }}</span>
      </div>
    }
  `,
  styles: [`
    .offline-banner {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 8px 16px;
      background: var(--danger);
      color: white;
      font-size: 13px;
      font-weight: 500;
    }
    .offline-banner i { font-size: 16px; }
  `],
})
export class OfflineBannerComponent {
  offline = signal(typeof navigator !== 'undefined' ? !navigator.onLine : false);

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => this.offline.set(false));
      window.addEventListener('offline', () => this.offline.set(true));
    }
  }
}

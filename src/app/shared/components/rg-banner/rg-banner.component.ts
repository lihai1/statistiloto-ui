import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../../core/i18n/language.service';
import { TranslatePipe } from '../../pipes/translate.pipe';

/**
 * Dismissible responsible-gambling banner shown at the bottom of
 * authenticated screens. Re-appears after 7 days if dismissed.
 */
@Component({
  selector: 'app-rg-banner',
  standalone: true,
  imports: [RouterLink, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (visible()) {
      <div class="rg-banner" role="banner" aria-live="polite">
        <span class="rg-text">{{ 'rg.banner' | translate }}</span>
        <div class="rg-actions">
          <a routerLink="/responsible-gambling" class="rg-link">{{ 'rg.title' | translate }}</a>
          <button class="rg-dismiss" (click)="dismiss()" aria-label="dismiss">
            <i class="pi pi-times"></i>
          </button>
        </div>
      </div>
    }
  `,
  styles: [`
    .rg-banner {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      padding: 8px 16px;
      background: rgba(211, 47, 47, 0.08);
      border-top: 1px solid rgba(211, 47, 47, 0.2);
      font-size: 12px;
      color: var(--text-secondary);
      flex-wrap: wrap;
    }
    .rg-text { white-space: nowrap; }
    .rg-actions { display: flex; align-items: center; gap: 8px; }
    .rg-link {
      color: var(--danger);
      font-weight: 600;
      font-size: 12px;
      text-decoration: underline;
    }
    .rg-dismiss {
      background: transparent;
      border: none;
      color: var(--text-secondary);
      padding: 2px 6px;
      font-size: 14px;
    }
    .rg-dismiss:hover { color: var(--text); }
  `],
})
export class RgBannerComponent {
  private readonly lang = inject(LanguageService);
  private readonly storageKey = 'statistiloto-rg-banner-dismissed';
  private readonly reShowDays = 7;

  visible = signal(false);

  constructor() {
    this.check();
  }

  private check(): void {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (!stored) {
        this.visible.set(true);
        return;
      }
      const dismissedAt = parseInt(stored, 10);
      const daysSince = (Date.now() - dismissedAt) / (1000 * 60 * 60 * 24);
      if (daysSince > this.reShowDays) this.visible.set(true);
    } catch {
      this.visible.set(true);
    }
  }

  dismiss(): void {
    try { localStorage.setItem(this.storageKey, String(Date.now())); } catch { /* ignore */ }
    this.visible.set(false);
  }
}

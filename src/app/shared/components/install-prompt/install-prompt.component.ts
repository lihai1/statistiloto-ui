import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { TranslatePipe } from '../../pipes/translate.pipe';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

/**
 * PWA install prompt banner. Captures `beforeinstallprompt`,
 * shows a custom banner, and triggers the native prompt on click.
 * Re-shows after 30 days if dismissed.
 */
@Component({
  selector: 'app-install-prompt',
  standalone: true,
  imports: [TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (visible()) {
      <div class="install-banner">
        <i class="pi pi-download install-icon"></i>
        <div class="install-text">
          <strong>{{ 'pwa.install' | translate }}</strong>
          <span>{{ 'pwa.installBody' | translate }}</span>
        </div>
        <button class="primary install-btn" (click)="install()">{{ 'pwa.installNow' | translate }}</button>
        <button class="install-dismiss" (click)="dismiss()" aria-label="dismiss">
          <i class="pi pi-times"></i>
        </button>
      </div>
    }
  `,
  styles: [`
    .install-banner {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 16px;
      background: var(--card-bg);
      border-bottom: 1px solid var(--border);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }
    .install-icon { font-size: 24px; color: var(--primary); flex-shrink: 0; }
    .install-text { flex: 1; display: flex; flex-direction: column; gap: 2px; min-width: 0; }
    .install-text strong { font-size: 14px; color: var(--text); }
    .install-text span { font-size: 12px; color: var(--text-secondary); }
    .install-btn { padding: 8px 16px; font-size: 14px; flex-shrink: 0; }
    .install-dismiss {
      background: transparent;
      border: none;
      color: var(--text-secondary);
      padding: 4px 8px;
      font-size: 16px;
      flex-shrink: 0;
    }
    .install-dismiss:hover { color: var(--text); }
  `],
})
export class InstallPromptComponent {
  private readonly storageKey = 'statistiloto-install-dismissed';
  private readonly reShowDays = 30;

  visible = signal(false);
  private deferredPrompt: BeforeInstallPromptEvent | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('beforeinstallprompt', (e: Event) => {
        e.preventDefault();
        this.deferredPrompt = e as BeforeInstallPromptEvent;
        this.checkShouldShow();
      });
    }
  }

  private checkShouldShow(): void {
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

  async install(): Promise<void> {
    if (this.deferredPrompt) {
      this.deferredPrompt.prompt();
      await this.deferredPrompt.userChoice;
      this.deferredPrompt = null;
    }
    this.visible.set(false);
  }

  dismiss(): void {
    try { localStorage.setItem(this.storageKey, String(Date.now())); } catch { /* ignore */ }
    this.visible.set(false);
  }
}

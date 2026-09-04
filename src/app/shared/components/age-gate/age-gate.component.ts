import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { LanguageService } from '../../../core/i18n/language.service';
import { TranslatePipe } from '../../pipes/translate.pipe';

/**
 * Full-screen 18+ age verification interstitial.
 * Shown on first visit (and re-prompted every 30 days).
 * Stores acceptance in localStorage. For real legal compliance,
 * a Keycloak user attribute should also be set.
 */
@Component({
  selector: 'app-age-gate',
  standalone: true,
  imports: [TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (show()) {
      <div class="age-gate-overlay">
        <div class="age-gate-card">
          @if (declined()) {
            <h2>{{ 'ageGate.declined' | translate }}</h2>
            <p>{{ 'ageGate.declinedBody' | translate }}</p>
          } @else {
            <div class="age-gate-icon">
              <i class="pi pi-shield"></i>
            </div>
            <h2>{{ 'ageGate.title' | translate }}</h2>
            <p>{{ 'ageGate.body' | translate }}</p>
            <div class="age-gate-actions">
              <button class="primary" (click)="confirm()">{{ 'ageGate.confirm' | translate }}</button>
              <button class="secondary" (click)="decline()">{{ 'ageGate.decline' | translate }}</button>
            </div>
          }
        </div>
      </div>
    }
  `,
  styles: [`
    .age-gate-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.85);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 10000;
      padding: 20px;
    }
    .age-gate-card {
      background: var(--card-bg);
      border-radius: 12px;
      padding: 40px 32px;
      max-width: 400px;
      text-align: center;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
    }
    .age-gate-icon {
      font-size: 48px;
      color: var(--primary);
      margin-bottom: 16px;
    }
    .age-gate-card h2 {
      margin: 0 0 12px;
      font-size: 22px;
      color: var(--text);
    }
    .age-gate-card p {
      color: var(--text-secondary);
      margin: 0 0 24px;
      font-size: 15px;
      line-height: 1.5;
    }
    .age-gate-actions {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .age-gate-actions .primary {
      padding: 12px 24px;
      font-size: 16px;
    }
    .age-gate-actions .secondary {
      padding: 12px 24px;
      font-size: 14px;
      color: var(--text-secondary);
    }
  `],
})
export class AgeGateComponent {
  private readonly lang = inject(LanguageService);
  private readonly storageKey = 'statistiloto-age-verified';
  private readonly rePromptDays = 30;

  show = signal(false);
  declined = signal(false);

  constructor() {
    this.check();
  }

  private check(): void {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (!stored) {
        this.show.set(true);
        return;
      }
      const verifiedAt = parseInt(stored, 10);
      const daysSince = (Date.now() - verifiedAt) / (1000 * 60 * 60 * 24);
      if (daysSince > this.rePromptDays) {
        this.show.set(true);
      }
    } catch {
      this.show.set(true);
    }
  }

  confirm(): void {
    try { localStorage.setItem(this.storageKey, String(Date.now())); } catch { /* ignore */ }
    this.show.set(false);
  }

  decline(): void {
    this.declined.set(true);
  }
}

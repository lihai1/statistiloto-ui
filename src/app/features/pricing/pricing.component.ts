import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';

interface PlanRow {
  featureKey: string;
  freeKey: string;
  paidKey: string;
}

@Component({
  selector: 'app-pricing',
  standalone: true,
  imports: [RouterLink, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="card pricing-page">
      <h2>{{ 'pricing.title' | translate }}</h2>
      <p class="subtitle">{{ 'pricing.subtitle' | translate }}</p>

      <div class="plans-grid">
        <!-- Free plan -->
        <div class="plan-card" [class.current]="isFree()">
          <div class="plan-header">
            <h3>{{ 'pricing.free' | translate }}</h3>
            <p class="plan-desc">{{ 'pricing.freeDesc' | translate }}</p>
          </div>
          <div class="plan-features">
            @for (row of rows; track row.featureKey) {
              <div class="feature-row">
                <i class="pi pi-check free-icon"></i>
                <span class="feature-name">{{ row.featureKey | translate }}</span>
                <span class="feature-val">{{ row.freeKey | translate }}</span>
              </div>
            }
          </div>
          @if (isFree()) {
            <span class="current-badge">{{ 'pricing.currentPlan' | translate }}</span>
          }
        </div>

        <!-- Paid plan -->
        <div class="plan-card paid-card" [class.current]="isPaid()">
          <div class="plan-header">
            <h3>{{ 'pricing.paid' | translate }}</h3>
            <p class="plan-desc">{{ 'pricing.paidDesc' | translate }}</p>
          </div>
          <div class="plan-features">
            @for (row of rows; track row.featureKey) {
              <div class="feature-row">
                <i class="pi pi-check-circle paid-icon"></i>
                <span class="feature-name">{{ row.featureKey | translate }}</span>
                <span class="feature-val">{{ row.paidKey | translate }}</span>
              </div>
            }
          </div>
          @if (!isPaid() && !isAdmin()) {
            <button class="primary upgrade-cta" (click)="contactUpgrade()">
              {{ 'pricing.contactUpgrade' | translate }}
            </button>
          } @else if (isPaid()) {
            <span class="current-badge">{{ 'pricing.currentPlan' | translate }}</span>
          }
        </div>
      </div>

      <p class="rg-disclaimer">{{ 'rg.disclaimer' | translate }}</p>

      <div class="legal-footer">
        <a routerLink="/profile" class="legal-link">{{ 'nav.profile' | translate }}</a>
        <span class="dot">·</span>
        <a routerLink="/terms" class="legal-link">{{ 'terms.title' | translate }}</a>
        <span class="dot">·</span>
        <a routerLink="/" class="legal-link">{{ 'common.backHome' | translate }}</a>
      </div>
    </section>
  `,
  styles: [`
    .pricing-page { max-width: 800px; margin: 0 auto; }
    .pricing-page h2 { font-size: 24px; color: var(--primary); margin: 0 0 8px; text-align: center; }
    .subtitle { text-align: center; color: var(--text-secondary); margin: 0 0 32px; }

    .plans-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }
    @media (max-width: 600px) {
      .plans-grid { grid-template-columns: 1fr; }
    }

    .plan-card {
      border: 2px solid var(--border);
      border-radius: 12px;
      padding: 24px;
      position: relative;
      transition: border-color 0.2s;
    }
    .plan-card.current { border-color: var(--primary); }
    .paid-card { border-color: var(--success); }
    .paid-card.current { border-color: var(--success); }

    .plan-header h3 { font-size: 22px; margin: 0 0 4px; color: var(--text); }
    .plan-desc { font-size: 13px; color: var(--text-secondary); margin: 0 0 20px; }

    .plan-features { display: flex; flex-direction: column; gap: 12px; margin-bottom: 24px; }
    .feature-row {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
    }
    .free-icon { color: var(--text-secondary); font-size: 14px; }
    .paid-icon { color: var(--success); font-size: 16px; }
    .feature-name { color: var(--text); flex: 1; }
    .feature-val { color: var(--text-secondary); font-size: 13px; font-weight: 600; }

    .upgrade-cta {
      width: 100%;
      padding: 12px;
      font-size: 15px;
    }

    .current-badge {
      display: block;
      text-align: center;
      padding: 10px;
      background: var(--bg);
      border-radius: 6px;
      color: var(--text-secondary);
      font-size: 14px;
      font-weight: 600;
    }

    .rg-disclaimer {
      text-align: center;
      color: var(--text-secondary);
      font-size: 13px;
      margin: 32px 0 0;
    }

    .legal-footer {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      margin-top: 24px;
      padding-top: 20px;
      border-top: 1px solid var(--border);
      font-size: 14px;
      flex-wrap: wrap;
    }
    .legal-link { color: var(--primary); }
    .dot { color: var(--text-secondary); }
  `],
})
export class PricingComponent {
  private auth = inject(AuthService);

  rows: PlanRow[] = [
    { featureKey: 'pricing.feature.generate', freeKey: 'pricing.feature.generateFree', paidKey: 'pricing.feature.generatePaid' },
    { featureKey: 'pricing.feature.simulate', freeKey: 'pricing.feature.simulateFree', paidKey: 'pricing.feature.simulatePaid' },
    { featureKey: 'pricing.feature.chat', freeKey: 'pricing.feature.chatFree', paidKey: 'pricing.feature.chatPaid' },
    { featureKey: 'pricing.feature.ai', freeKey: 'pricing.feature.aiFree', paidKey: 'pricing.feature.aiPaid' },
    { featureKey: 'pricing.feature.stats', freeKey: 'pricing.feature.statsFree', paidKey: 'pricing.feature.statsPaid' },
  ];

  isFree(): boolean {
    return !this.auth.isAdmin() && !this.isPaid();
  }

  isPaid(): boolean {
    // PAID role detection — mirrors AuthService admin detection pattern
    return false; // Placeholder: no PAID role signal in AuthService yet
  }

  isAdmin(): boolean {
    return this.auth.isAdmin();
  }

  contactUpgrade(): void {
    if (typeof window !== 'undefined') {
      window.location.href = 'mailto:contact@statistiloto.local?subject=Upgrade%20Request';
    }
  }
}

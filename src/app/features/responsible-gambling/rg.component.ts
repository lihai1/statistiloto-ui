import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../core/i18n/language.service';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-responsible-gambling',
  standalone: true,
  imports: [RouterLink, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="card rg-page">
      <h2>{{ 'rg.title' | translate }}</h2>
      <p class="intro">{{ 'rg.intro' | translate }}</p>

      <div class="rg-disclaimer-box">
        <i class="pi pi-info-circle"></i>
        <span>{{ 'rg.disclaimer' | translate }}</span>
      </div>

      <!-- Helpline -->
      <div class="rg-section">
        <h3><i class="pi pi-phone"></i> {{ 'rg.helpline' | translate }}</h3>
        <a href="https://www.himurit.org.il" target="_blank" rel="noopener" class="rg-helpline-link">
          עמותת הימורית
        </a>
      </div>

      <!-- Self-exclusion -->
      <div class="rg-section">
        <h3><i class="pi pi-ban"></i> {{ 'rg.selfExclusion' | translate }}</h3>
        <p class="section-desc">{{ 'rg.selfExclusionDesc' | translate }}</p>
        <div class="exclusion-buttons">
          <button class="secondary" (click)="exclude('7')">{{ 'rg.exclude7' | translate }}</button>
          <button class="secondary" (click)="exclude('30')">{{ 'rg.exclude30' | translate }}</button>
          <button class="secondary" (click)="exclude('90')">{{ 'rg.exclude90' | translate }}</button>
          <button class="danger-btn" (click)="exclude('permanent')">{{ 'rg.excludePermanent' | translate }}</button>
        </div>
        @if (excluded()) {
          <p class="excluded-msg">{{ 'rg.excluded' | translate }}</p>
        }
      </div>

      <!-- Spend tracking -->
      <div class="rg-section">
        <h3><i class="pi pi-chart-line"></i> {{ 'rg.spendTracking' | translate }}</h3>
        <p class="spend-amount">{{ 'rg.noSpend' | translate }}</p>
      </div>

      <!-- Take a break -->
      <div class="rg-section">
        <h3><i class="pi pi-pause-circle"></i> {{ 'rg.takeBreak' | translate }}</h3>
        <p class="section-desc">{{ 'rg.takeBreakDesc' | translate }}</p>
        <button class="secondary" (click)="takeBreak()">{{ 'rg.takeBreak' | translate }}</button>
        @if (breakUntil()) {
          <p class="break-msg">{{ 'rg.breakActive' | translate:{ time: breakUntil()! } }}</p>
        }
      </div>

      <!-- Resources -->
      <div class="rg-section">
        <h3><i class="pi pi-external-link"></i> {{ 'rg.resources' | translate }}</h3>
        <ul class="resource-list">
          <li><a href="https://www.himurit.org.il" target="_blank" rel="noopener">עמותת הימורית — עזרה ראשונה</a></li>
          <li><a href="tel:1800200900">קו טלפוני: 1-800-200-900</a></li>
        </ul>
      </div>

      <div class="legal-footer">
        <a routerLink="/terms" class="legal-link">{{ 'terms.title' | translate }}</a>
        <span class="dot">·</span>
        <a routerLink="/privacy" class="legal-link">{{ 'privacy.title' | translate }}</a>
        <span class="dot">·</span>
        <a routerLink="/" class="legal-link">{{ 'common.backHome' | translate }}</a>
      </div>
    </section>
  `,
  styles: [`
    .rg-page { max-width: 800px; margin: 0 auto; }
    .rg-page h2 { font-size: 24px; color: var(--primary); margin: 0 0 16px; }
    .intro { color: var(--text-secondary); margin: 0 0 20px; font-size: 15px; line-height: 1.6; }

    .rg-disclaimer-box {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      padding: 14px 16px;
      background: rgba(211, 47, 47, 0.08);
      border: 1px solid rgba(211, 47, 47, 0.2);
      border-radius: 8px;
      margin-bottom: 24px;
      font-size: 14px;
      color: var(--text);
    }
    .rg-disclaimer-box i { color: var(--danger); font-size: 18px; flex-shrink: 0; margin-top: 2px; }

    .rg-section { margin-bottom: 28px; }
    .rg-section h3 {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 17px;
      color: var(--text);
      margin: 0 0 8px;
    }
    .rg-section h3 i { color: var(--primary); }
    .section-desc { color: var(--text-secondary); font-size: 14px; margin: 0 0 12px; }
    .rg-helpline-link { color: var(--primary); font-weight: 600; }

    .exclusion-buttons { display: flex; flex-wrap: wrap; gap: 8px; }
    .exclusion-buttons .secondary { padding: 8px 16px; font-size: 14px; }
    .danger-btn {
      background: transparent;
      border: 1px solid var(--danger);
      color: var(--danger);
      padding: 8px 16px;
      font-size: 14px;
      border-radius: 6px;
    }
    .danger-btn:hover { background: var(--danger); color: white; }

    .excluded-msg, .break-msg {
      margin-top: 12px;
      padding: 10px 14px;
      background: rgba(211, 47, 47, 0.08);
      border-radius: 6px;
      color: var(--danger);
      font-size: 14px;
    }

    .spend-amount { font-size: 18px; color: var(--text); font-weight: 600; }

    .resource-list { list-style: none; padding: 0; margin: 0; }
    .resource-list li { padding: 6px 0; }
    .resource-list a { color: var(--primary); font-size: 14px; }

    .legal-footer {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-top: 32px;
      padding-top: 20px;
      border-top: 1px solid var(--border);
      font-size: 14px;
    }
    .legal-link { color: var(--primary); }
    .dot { color: var(--text-secondary); }
  `],
})
export class ResponsibleGamblingComponent {
  private readonly lang = inject(LanguageService);

  excluded = signal(false);
  breakUntil = signal<string | null>(null);

  exclude(period: string): void {
    if (!confirm(this.lang.t('rg.selfExclusionDesc'))) return;
    this.excluded.set(true);
  }

  takeBreak(): void {
    const until = new Date(Date.now() + 24 * 60 * 60 * 1000);
    this.breakUntil.set(until.toLocaleString());
  }
}

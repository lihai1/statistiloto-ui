import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-privacy',
  standalone: true,
  imports: [RouterLink, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="card legal-page">
      <h2>{{ 'privacy.title' | translate }}</h2>
      <p class="intro">{{ 'privacy.intro' | translate }}</p>

      <div class="legal-section">
        <h3>{{ 'privacy.s1Title' | translate }}</h3>
        <p>{{ 'privacy.s1Body' | translate }}</p>
      </div>
      <div class="legal-section">
        <h3>{{ 'privacy.s2Title' | translate }}</h3>
        <p>{{ 'privacy.s2Body' | translate }}</p>
      </div>
      <div class="legal-section">
        <h3>{{ 'privacy.s3Title' | translate }}</h3>
        <p>{{ 'privacy.s3Body' | translate }}</p>
      </div>
      <div class="legal-section">
        <h3>{{ 'privacy.s4Title' | translate }}</h3>
        <p>{{ 'privacy.s4Body' | translate }}</p>
      </div>
      <div class="legal-section">
        <h3>{{ 'privacy.s5Title' | translate }}</h3>
        <p>{{ 'privacy.s5Body' | translate }}</p>
      </div>

      <div class="legal-footer">
        <a routerLink="/terms" class="legal-link">{{ 'terms.title' | translate }}</a>
        <span class="dot">·</span>
        <a routerLink="/responsible-gambling" class="legal-link">{{ 'rg.title' | translate }}</a>
        <span class="dot">·</span>
        <a routerLink="/" class="legal-link">{{ 'common.backHome' | translate }}</a>
      </div>
    </section>
  `,
  styles: [`
    .legal-page { max-width: 800px; margin: 0 auto; }
    .legal-page h2 { font-size: 24px; color: var(--primary); margin: 0 0 16px; }
    .intro { color: var(--text-secondary); margin: 0 0 24px; font-size: 15px; }
    .legal-section { margin-bottom: 24px; }
    .legal-section h3 { font-size: 17px; color: var(--text); margin: 0 0 8px; }
    .legal-section p { color: var(--text-secondary); line-height: 1.7; margin: 0; font-size: 14px; }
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
export class PrivacyComponent {}

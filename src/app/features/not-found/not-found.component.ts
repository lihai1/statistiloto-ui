import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="not-found">
      <div class="nf-emoji">{{ 'notFound.emoji' | translate }}</div>
      <h2>{{ 'notFound.title' | translate }}</h2>
      <p>{{ 'notFound.body' | translate }}</p>
      <a routerLink="/" class="primary nf-cta">{{ 'common.backHome' | translate }}</a>
    </section>
  `,
  styles: [`
    .not-found {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 80px 24px;
      min-height: 50vh;
    }
    .nf-emoji { font-size: 72px; margin-bottom: 16px; }
    .not-found h2 { font-size: 24px; color: var(--text); margin: 0 0 8px; }
    .not-found p { color: var(--text-secondary); margin: 0 0 24px; font-size: 15px; }
    .nf-cta {
      padding: 12px 28px;
      font-size: 15px;
      text-decoration: none;
      display: inline-block;
    }
  `],
})
export class NotFoundComponent {}

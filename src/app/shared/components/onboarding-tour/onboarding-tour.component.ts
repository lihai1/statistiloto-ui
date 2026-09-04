import { ChangeDetectionStrategy, Component, EventEmitter, Output, inject, signal } from '@angular/core';
import { TranslatePipe } from '../../pipes/translate.pipe';

/**
 * 3-step first-run onboarding overlay. Shown once per user
 * (localStorage flag). Emits `done` when completed or skipped.
 */
@Component({
  selector: 'app-onboarding-tour',
  standalone: true,
  imports: [TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (show()) {
      <div class="onboarding-overlay">
        <div class="onboarding-card">
          <button class="skip-btn" (click)="skip()">{{ 'onboarding.skip' | translate }}</button>

          <div class="step-content">
            <div class="step-icon">
              <i class="pi {{ steps[step()].icon }}"></i>
            </div>
            <h2>{{ steps[step()].titleKey | translate }}</h2>
            <p>{{ steps[step()].bodyKey | translate }}</p>
          </div>

          <div class="step-dots">
            @for (s of steps; track $index) {
              <span class="dot" [class.active]="$index === step()"></span>
            }
          </div>

          <div class="step-actions">
            @if (step() < steps.length - 1) {
              <button class="primary" (click)="next()">{{ 'onboarding.next' | translate }}</button>
            } @else {
              <button class="primary" (click)="done()">{{ 'onboarding.done' | translate }}</button>
            }
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .onboarding-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.75);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 10000;
      padding: 20px;
    }
    .onboarding-card {
      background: var(--card-bg);
      border-radius: 12px;
      padding: 40px 32px 32px;
      max-width: 420px;
      width: 100%;
      text-align: center;
      position: relative;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
    }
    .skip-btn {
      position: absolute;
      top: 12px;
      inset-inline-end: 12px;
      background: transparent;
      border: none;
      color: var(--text-secondary);
      font-size: 13px;
      padding: 4px 8px;
    }
    .skip-btn:hover { color: var(--text); }
    .step-icon {
      font-size: 56px;
      color: var(--primary);
      margin-bottom: 20px;
    }
    .step-content h2 {
      margin: 0 0 12px;
      font-size: 22px;
      color: var(--text);
    }
    .step-content p {
      color: var(--text-secondary);
      font-size: 15px;
      line-height: 1.6;
      margin: 0 0 24px;
    }
    .step-dots {
      display: flex;
      justify-content: center;
      gap: 8px;
      margin-bottom: 24px;
    }
    .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--border);
      transition: background 0.2s;
    }
    .dot.active { background: var(--primary); }
    .step-actions .primary {
      padding: 12px 32px;
      font-size: 16px;
      width: 100%;
    }
  `],
})
export class OnboardingTourComponent {
  private readonly storageKey = 'statistiloto-onboarding-complete';

  show = signal(false);
  step = signal(0);

  @Output() completed = new EventEmitter<void>();

  steps = [
    { icon: 'pi-bolt', titleKey: 'onboarding.step1Title', bodyKey: 'onboarding.step1Body' },
    { icon: 'pi-star', titleKey: 'onboarding.step2Title', bodyKey: 'onboarding.step2Body' },
    { icon: 'pi-comments', titleKey: 'onboarding.step3Title', bodyKey: 'onboarding.step3Body' },
  ];

  constructor() {
    this.check();
  }

  private check(): void {
    try {
      const done = localStorage.getItem(this.storageKey);
      if (!done) this.show.set(true);
    } catch {
      this.show.set(true);
    }
  }

  next(): void {
    if (this.step() < this.steps.length - 1) {
      this.step.update((s) => s + 1);
    }
  }

  done(): void {
    this.finish();
    this.completed.emit();
  }

  skip(): void {
    this.finish();
    this.completed.emit();
  }

  private finish(): void {
    try { localStorage.setItem(this.storageKey, String(Date.now())); } catch { /* ignore */ }
    this.show.set(false);
  }
}

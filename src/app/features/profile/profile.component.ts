import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api/api.service';
import { AuthService } from '../../core/auth/auth.service';
import { LanguageService } from '../../core/i18n/language.service';
import { ToastService } from '../../shared/components/toast/toast.service';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { UserProfileResponse, SavedNumbersResponse } from '../../shared/models/lottery.models';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [RouterLink, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="card profile-page">
      <h2>{{ 'profile.title' | translate }}</h2>

      @if (loading()) {
        <p class="loading-text">{{ 'saved.loading' | translate }}</p>
      } @else if (profile()) {
        <div class="profile-header">
          <div class="avatar">
            <i class="pi pi-user"></i>
          </div>
          <div class="profile-info">
            <h3>{{ profile()?.displayName }}</h3>
            <span class="tier-badge tier-{{ tierClass() }}">{{ tierLabel() | translate }}</span>
          </div>
        </div>

        <div class="profile-grid">
          <div class="profile-field">
            <span class="field-label">{{ 'profile.email' | translate }}</span>
            <span class="field-value">{{ profile()?.email || '—' }}</span>
          </div>
          <div class="profile-field">
            <span class="field-label">{{ 'profile.savedCount' | translate }}</span>
            <span class="field-value">{{ savedCount() }}</span>
          </div>
        </div>

        @if (!isAdmin()) {
          <div class="upgrade-section">
            <div class="upgrade-content">
              <h4>{{ 'profile.upgrade' | translate }}</h4>
              <p>{{ 'profile.upgradeDesc' | translate }}</p>
            </div>
            <a routerLink="/pricing" class="primary upgrade-btn">{{ 'pricing.upgrade' | translate }}</a>
          </div>
        }

        <div class="actions-section">
          <h3>{{ 'profile.actions' | translate }}</h3>
          <div class="action-buttons">
            <button class="secondary" (click)="changePassword()">
              <i class="pi pi-key"></i> {{ 'profile.changePassword' | translate }}
            </button>
            <button class="secondary" (click)="manageAccount()">
              <i class="pi pi-cog"></i> {{ 'profile.manageAccount' | translate }}
            </button>
            <button class="secondary" (click)="downloadData()">
              <i class="pi pi-download"></i> {{ 'profile.downloadData' | translate }}
            </button>
            <button class="danger-btn" (click)="deleteAccount()">
              <i class="pi pi-trash"></i> {{ 'profile.deleteAccount' | translate }}
            </button>
          </div>
        </div>
      } @else {
        <p class="error">{{ 'common.error' | translate }}</p>
      }

      <div class="legal-footer">
        <a routerLink="/terms" class="legal-link">{{ 'terms.title' | translate }}</a>
        <span class="dot">·</span>
        <a routerLink="/privacy" class="legal-link">{{ 'privacy.title' | translate }}</a>
        <span class="dot">·</span>
        <a routerLink="/responsible-gambling" class="legal-link">{{ 'rg.title' | translate }}</a>
      </div>
    </section>
  `,
  styles: [`
    .profile-page { max-width: 600px; margin: 0 auto; }
    .profile-page h2 { font-size: 24px; color: var(--primary); margin: 0 0 24px; }
    .loading-text { color: var(--text-secondary); }

    .profile-header {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 24px;
    }
    .avatar {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background: var(--primary);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 28px;
      flex-shrink: 0;
    }
    .profile-info h3 { margin: 0 0 6px; font-size: 20px; color: var(--text); }

    .tier-badge {
      display: inline-block;
      padding: 3px 12px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 600;
    }
    .tier-free { background: var(--border); color: var(--text-secondary); }
    .tier-paid { background: rgba(56, 142, 60, 0.15); color: var(--success); }
    .tier-admin { background: rgba(25, 118, 210, 0.15); color: var(--primary); }

    .profile-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin-bottom: 24px;
    }
    @media (max-width: 600px) {
      .profile-grid { grid-template-columns: 1fr; }
    }
    .profile-field {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 12px 16px;
      background: var(--bg);
      border-radius: 8px;
    }
    .field-label { font-size: 12px; color: var(--text-secondary); }
    .field-value { font-size: 15px; color: var(--text); }

    .upgrade-section {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 16px 20px;
      background: rgba(56, 142, 60, 0.08);
      border: 1px solid rgba(56, 142, 60, 0.2);
      border-radius: 8px;
      margin-bottom: 24px;
    }
    .upgrade-content h4 { margin: 0 0 4px; font-size: 15px; color: var(--text); }
    .upgrade-content p { margin: 0; font-size: 13px; color: var(--text-secondary); }
    .upgrade-btn { padding: 8px 20px; font-size: 14px; text-decoration: none; display: inline-block; }

    .actions-section h3 { font-size: 17px; margin: 0 0 12px; color: var(--text); }
    .action-buttons { display: flex; flex-direction: column; gap: 10px; }
    .action-buttons button {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px 16px;
      font-size: 14px;
      text-align: start;
      justify-content: flex-start;
    }
    .danger-btn {
      background: transparent;
      border: 1px solid var(--danger);
      color: var(--danger);
      border-radius: 6px;
    }
    .danger-btn:hover { background: var(--danger); color: white; }

    .legal-footer {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-top: 32px;
      padding-top: 20px;
      border-top: 1px solid var(--border);
      font-size: 14px;
      flex-wrap: wrap;
    }
    .legal-link { color: var(--primary); }
    .dot { color: var(--text-secondary); }
  `],
})
export class ProfileComponent implements OnInit {
  private api = inject(ApiService);
  private auth = inject(AuthService);
  private lang = inject(LanguageService);
  private toast = inject(ToastService);
  private destroyRef = inject(DestroyRef);

  loading = signal(true);
  profile = signal<UserProfileResponse | null>(null);
  savedCount = signal(0);
  isAdmin = this.auth.isAdmin;

  ngOnInit(): void {
    this.api.getProfile().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (p) => {
        this.profile.set(p);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
    this.api.getSavedNumbers().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (nums: SavedNumbersResponse[]) => this.savedCount.set(nums.length),
      error: () => {},
    });
  }

  tierClass(): string {
    const roles = this.profile()?.roles ?? [];
    if (roles.includes('ADMIN') || roles.includes('admin')) return 'admin';
    if (roles.includes('PAID') || roles.includes('paid')) return 'paid';
    return 'free';
  }

  tierLabel(): string {
    const cls = this.tierClass();
    if (cls === 'admin') return 'profile.tierBadge.admin';
    if (cls === 'paid') return 'profile.tierBadge.paid';
    return 'profile.tierBadge.free';
  }

  changePassword(): void {
    if (typeof window !== 'undefined') {
      window.open('/auth/realms/statistiloto/account/', '_blank');
    }
  }

  manageAccount(): void {
    if (typeof window !== 'undefined') {
      window.open('/auth/realms/statistiloto/account/', '_blank');
    }
  }

  downloadData(): void {
    const data = {
      profile: this.profile(),
      savedNumbers: this.savedCount(),
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'statistiloto-my-data.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  deleteAccount(): void {
    if (!confirm(this.lang.t('profile.deleteConfirm'))) return;
    this.toast.info(this.lang.t('profile.deleteAccount'));
    // Account deletion is admin-assisted — direct user to Keycloak account console
    if (typeof window !== 'undefined') {
      window.open('/auth/realms/statistiloto/account/', '_blank');
    }
  }
}

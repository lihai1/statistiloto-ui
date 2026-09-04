import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { fromEvent } from 'rxjs';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from './core/auth/auth.service';
import { LanguageService } from './core/i18n/language.service';
import { ThemeService } from './core/theme/theme.service';
import { TranslatePipe } from './shared/pipes/translate.pipe';
import { ToastOverlayComponent } from './shared/components/toast/toast-overlay.component';
import { AgentWidgetComponent } from './shared/components/agent-widget/agent-widget.component';
import { AgeGateComponent } from './shared/components/age-gate/age-gate.component';
import { RgBannerComponent } from './shared/components/rg-banner/rg-banner.component';
import { OnboardingTourComponent } from './shared/components/onboarding-tour/onboarding-tour.component';
import { InstallPromptComponent } from './shared/components/install-prompt/install-prompt.component';
import { OfflineBannerComponent } from './shared/components/offline-banner/offline-banner.component';
import { ArchiveWindowPopoverComponent } from './shared/components/archive-window-popover/archive-window-popover.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    TranslatePipe,
    ToastOverlayComponent,
    AgentWidgetComponent,
    AgeGateComponent,
    RgBannerComponent,
    OnboardingTourComponent,
    InstallPromptComponent,
    OfflineBannerComponent,
    ArchiveWindowPopoverComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="app-layout">
      <!-- Age gate (first-visit interstitial) -->
      <app-age-gate />

      <!-- Onboarding tour (first authenticated visit) -->
      @if (auth.isAuthenticated()) {
        <app-onboarding-tour />
      }

      <!-- Scrim for mobile sidebar overlay -->
      @if (sidebarOpen() && isMobile()) {
        <div class="sidebar-scrim" (click)="toggleSidebar()"></div>
      }

      <!-- Sidebar (desktop: fixed, mobile: overlay when opened) -->
      <aside class="app-sidebar" [class.open]="sidebarOpen()" [class.collapsed]="!sidebarOpen() && !isMobile()">
        <div class="sidebar-header">
          <a routerLink="/" class="sidebar-brand">{{ 'app.title' | translate }}</a>
        </div>

        <nav class="sidebar-nav">
          <span class="sidebar-section-label">{{ 'menu.navigation' | translate }}</span>
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">
            <i class="pi pi-home"></i> {{ 'nav.home' | translate }}
          </a>
          <a routerLink="/generate" routerLinkActive="active">
            <i class="pi pi-bolt"></i> {{ 'nav.generate' | translate }}
          </a>
          <a routerLink="/lucky" routerLinkActive="active">
            <i class="pi pi-star"></i> {{ 'nav.lucky' | translate }}
          </a>
          <a routerLink="/statistics" routerLinkActive="active">
            <i class="pi pi-chart-bar"></i> {{ 'nav.statistics' | translate }}
          </a>
          <a routerLink="/analyze" routerLinkActive="active">
            <i class="pi pi-search"></i> {{ 'nav.analyze' | translate }}
          </a>
          <a routerLink="/simulate" routerLinkActive="active">
            <i class="pi pi-calculator"></i> {{ 'nav.simulate' | translate }}
          </a>
          <a routerLink="/saved" routerLinkActive="active">
            <i class="pi pi-bookmark"></i> {{ 'nav.saved' | translate }}
          </a>

          <span class="sidebar-section-label">{{ 'menu.ai' | translate }}</span>
          <a routerLink="/assistant" routerLinkActive="active">
            <i class="pi pi-comments"></i> {{ 'nav.assistant' | translate }}
          </a>

          @if (auth.isAdmin()) {
            <span class="sidebar-section-label">{{ 'menu.admin' | translate }}</span>
            <a routerLink="/admin/llm-config" routerLinkActive="active">
              <i class="pi pi-cog"></i> {{ 'nav.llmConfig' | translate }}
            </a>
            <a routerLink="/admin/token-usage" routerLinkActive="active">
              <i class="pi pi-database"></i> {{ 'nav.tokenUsage' | translate }}
            </a>
            <a routerLink="/admin/audit-log" routerLinkActive="active">
              <i class="pi pi-list"></i> {{ 'nav.auditLog' | translate }}
            </a>
            <a routerLink="/admin/scraper" routerLinkActive="active">
              <i class="pi pi-sync"></i> {{ 'nav.scraper' | translate }}
            </a>
          }
        </nav>

        <div class="sidebar-footer">
          @if (auth.isAuthenticated()) {
            <a routerLink="/profile" class="user-info-link">
              <div class="user-info">
                <i class="pi pi-user"></i>
                <span>{{ auth.username() }}</span>
              </div>
            </a>
            <div class="footer-actions">
              <a routerLink="/profile" class="secondary footer-btn">{{ 'nav.profile' | translate }}</a>
              <button class="secondary" (click)="auth.logout()">{{ 'auth.logout' | translate }}</button>
            </div>
          } @else {
            <div class="footer-actions">
              <button class="primary" (click)="auth.login()">{{ 'auth.login' | translate }}</button>
              <button class="secondary" (click)="auth.register()">{{ 'auth.register' | translate }}</button>
            </div>
          }
          <div class="footer-legal">
            <a routerLink="/terms">{{ 'terms.title' | translate }}</a>
            <span>·</span>
            <a routerLink="/privacy">{{ 'privacy.title' | translate }}</a>
            <span>·</span>
            <a routerLink="/responsible-gambling">{{ 'rg.title' | translate }}</a>
          </div>
        </div>
      </aside>

      <!-- Main content area -->
      <div class="app-main" [class.sidebar-collapsed]="!sidebarOpen() && !isMobile()">
        <app-install-prompt />
        <app-offline-banner />
        <header class="app-header">
          <button class="menu-toggle" (click)="toggleSidebar()" aria-label="menu">
            <i class="pi pi-bars"></i>
          </button>
          <span class="header-spacer"></span>
          @if (auth.isAuthenticated()) {
            <app-archive-window-popover />
          }
          <div class="header-actions">
            <button class="theme-toggle" (click)="theme.toggle()" aria-label="toggle dark mode">
              <i class="pi" [class.pi-sun]="theme.isDark()" [class.pi-moon]="!theme.isDark()"></i>
            </button>
            <button class="lang-toggle" (click)="lang.toggle()">{{ 'lang.toggle' | translate }}</button>
          </div>
        </header>

        <main class="app-content">
          <router-outlet />
        </main>

        <!-- Responsible gambling banner (authenticated pages only) -->
        @if (auth.isAuthenticated()) {
          <app-rg-banner />
        }
      </div>

      <!-- Bottom tab bar (mobile only) -->
      <nav class="bottom-tabs">
        <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">
          <i class="pi pi-home"></i>{{ 'nav.home' | translate }}
        </a>
        <a routerLink="/generate" routerLinkActive="active">
          <i class="pi pi-bolt"></i>{{ 'nav.generate' | translate }}
        </a>
        <a routerLink="/assistant" routerLinkActive="active">
          <i class="pi pi-comments"></i>{{ 'nav.assistant' | translate }}
        </a>
        <a routerLink="/statistics" routerLinkActive="active">
          <i class="pi pi-chart-bar"></i>{{ 'nav.statistics' | translate }}
        </a>
        @if (auth.isAdmin()) {
          <a routerLink="/admin" routerLinkActive="active">
            <i class="pi pi-cog"></i>{{ 'nav.admin' | translate }}
          </a>
        } @else {
          <a routerLink="/profile" routerLinkActive="active">
            <i class="pi pi-user"></i>{{ 'nav.profile' | translate }}
          </a>
        }
      </nav>

      <!-- Floating AI widget -->
      @if (auth.isAuthenticated()) {
        <app-agent-widget />
      }

      <!-- Toast overlay -->
      <app-toast-overlay />
    </div>
  `,
})
export class AppComponent {
  protected auth = inject(AuthService);
  protected lang = inject(LanguageService);
  protected theme = inject(ThemeService);
  private destroyRef = inject(DestroyRef);

  readonly mobileBreakpoint = 768;
  isMobile = signal(typeof window !== 'undefined' && window.innerWidth <= this.mobileBreakpoint);
  sidebarOpen = signal(typeof window !== 'undefined' && window.innerWidth > this.mobileBreakpoint);

  constructor() {
    // Track window resize so isMobile() and sidebar state stay reactive.
    if (typeof window !== 'undefined') {
      fromEvent(window, 'resize').pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
        const mobile = window.innerWidth <= this.mobileBreakpoint;
        this.isMobile.set(mobile);
        // When switching to desktop, auto-open the sidebar.
        // When switching to mobile, auto-close it (it's an overlay there).
        if (!mobile && !this.sidebarOpen()) {
          this.sidebarOpen.set(true);
        } else if (mobile && this.sidebarOpen()) {
          this.sidebarOpen.set(false);
        }
      });
    }
  }

  toggleSidebar(): void {
    this.sidebarOpen.update((v) => !v);
  }
}

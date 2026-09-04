import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api/api.service';
import { AgentContextService } from '../../core/api/agent-context.service';
import { LanguageService } from '../../core/i18n/language.service';
import { ArchiveWindowService } from '../../shared/services/archive-window.service';
import { ToastService } from '../../shared/components/toast/toast.service';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { ArchiveWindowComponent } from '../../shared/components/archive-window/archive-window.component';
import { ArchiveSummaryComponent } from '../../shared/components/archive-summary/archive-summary.component';
import {
  NumberSetListComponent,
  NumberSetItem,
} from '../../shared/components/number-set-list/number-set-list.component';
import { AnalyzeModalComponent } from '../../shared/components/analyze-modal/analyze-modal.component';
import { subscribeWithError } from '../../shared/utils/http-loading';
import {
  LotteryResultResponse,
  StatisticsRequest,
} from '../../shared/models/lottery.models';

@Component({
  selector: 'app-statistics',
  standalone: true,
  imports: [
    FormsModule,
    TranslatePipe,
    ArchiveSummaryComponent,
    NumberSetListComponent,
    AnalyzeModalComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="card">
      <h2>{{ 'stats.title' | translate }}</h2>
      <p>{{ 'stats.subtitle' | translate }}</p>

      <app-archive-summary />

      <div class="form-grid">
        <div class="form-row">
          <label for="groupSize">{{ 'stats.groupSize' | translate }}</label>
          <select id="groupSize" [(ngModel)]="groupSize">
            @for (g of groupSizes; track g) {
              <option [ngValue]="g">{{ g }}</option>
            }
          </select>
        </div>

        <div class="form-row">
          <label for="howMany">{{ 'stats.howMany' | translate }}</label>
          <input id="howMany" type="number" min="1" max="50" [(ngModel)]="howMany" />
        </div>

        <div class="form-row">
          <label for="strength">{{ 'stats.strength' | translate }}</label>
          <select id="strength" [(ngModel)]="strength">
            <option value="strong">{{ 'generate.strength.strong' | translate }}</option>
            <option value="weak">{{ 'generate.strength.weak' | translate }}</option>
          </select>
        </div>
      </div>

      <button class="primary" (click)="load()">{{ 'stats.button' | translate }}</button>

      @if (result()?.pairs?.length) {
        <div class="results">
          <h3>{{ 'stats.results' | translate }}</h3>
          <app-number-set-list
            [items]="pairItems()"
            [showAnalyze]="true"
            [showSave]="false"
            [showDelete]="false"
            (analyze)="onAnalyze($event)"
          />
        </div>
        <div class="ask-ai-section">
          <button class="ask-ai-btn" (click)="askAI()">
            <i class="pi pi-comments"></i> {{ 'stats.askAI' | translate }}
          </button>
        </div>
      }
    </section>

    @if (modalOpen()) {
      <app-analyze-modal
        [formNumbers]="modalForm()"
        (close)="modalOpen.set(false)"
      />
    }
  `,
  styles: [`
    .form-grid { display: flex; gap: 16px; flex-wrap: wrap; margin: 16px 0; }
    .form-row { display: flex; flex-direction: column; gap: 4px; min-width: 140px; }
    .form-row label { font-size: 13px; color: var(--text-secondary); }
    input, select { padding: 8px; border: 1px solid var(--border); border-radius: 4px; }
    .results { margin-top: 24px; }
    .ask-ai-section { margin-top: 16px; }
    .ask-ai-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      background: var(--primary);
      color: white;
      border: none;
      padding: 10px 20px;
      border-radius: 6px;
      font-size: 14px;
      cursor: pointer;
    }
    .ask-ai-btn:hover { background: var(--primary-dark); }
  `],
})
export class StatisticsComponent {
  private api = inject(ApiService);
  private toast = inject(ToastService);
  protected lang = inject(LanguageService);
  private archive = inject(ArchiveWindowService);
  private agentContext = inject(AgentContextService);
  private destroyRef = inject(DestroyRef);

  groupSizes = [1, 2, 3, 4, 5, 6];
  groupSize = 2;
  howMany = 10;
  strength: 'strong' | 'weak' = 'strong';

  result = signal<LotteryResultResponse | null>(null);
  pairItems = signal<NumberSetItem[]>([]);

  modalOpen = signal(false);
  modalForm = signal<number[]>([]);

  load(): void {
    const req: StatisticsRequest = {
      howMany: this.howMany,
      formType: this.groupSize,
      from: this.archive.from(),
      to: this.archive.to(),
      strength: this.strength,
    };

    subscribeWithError({
      observable: this.api.getStatistics(req),
      toast: this.toast,
      lang: this.lang,
      destroyRef: this.destroyRef,
      next: (res) => {
        this.result.set(res);
        this.pairItems.set(
          (res.pairs ?? []).map((p) => ({
            numbers: p.numbers,
            count: p.count,
          })),
        );
      },
    });
  }

  onAnalyze(item: NumberSetItem): void {
    this.modalForm.set(item.numbers);
    this.modalOpen.set(true);
  }

  askAI(): void {
    const count = this.result()?.pairs?.length ?? 0;
    this.agentContext.ask(
      `I found ${count} frequent number groups in the statistics. Which of these groups has the highest historical frequency?`,
      {
        page: 'statistics',
        groupSize: this.groupSize,
        ordering: this.strength === 'strong' ? 'hot' : 'cold',
        archiveWindow: {
          from: this.archive.from(),
          to: this.archive.to(),
        },
      },
    );
  }
}

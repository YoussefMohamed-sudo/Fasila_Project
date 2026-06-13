import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { ProductService } from '../../core/services/product.service';
import { ContactService } from '../../services/contact.service';
import { DashboardService } from '../services/dashboard.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslateModule],
  template: `
        <div class="branded-dashboard">
          <div class="dashboard-header">
            <div class="header-content">
              <h1>{{ 'ADMIN.DASHBOARD' | translate }}</h1>
              <p>{{ 'ADMIN.WELCOME_SUBTITLE' | translate }}</p>
            </div>
            <div class="header-btns">
              <button class="btn-primary" routerLink="/admin/products/new">
                {{ 'ADMIN.NEW_PRODUCT' | translate }}
              </button>
            </div>
          </div>

          <!-- Branded Stats Section -->
          <div class="stats-row">
            <div class="stat-box">
              <div class="icon-wrap bg-green">🌱</div>
              <div class="stat-info">
                <span class="label">{{ 'ADMIN.TOTAL_PRODUCTS' | translate }}</span>
                <span class="value">{{ productCount }}</span>
              </div>
            </div>

            <div class="stat-box">
              <div class="icon-wrap bg-amber">📅</div>
              <div class="stat-info">
                <span class="label">{{ 'ADMIN.ACTIVE_EVENTS' | translate }}</span>
                <span class="value">{{ eventCount }}</span>
              </div>
            </div>

            <div class="stat-box">
              <div class="icon-wrap bg-teal">📧</div>
              <div class="stat-info">
                <span class="label">{{ 'ADMIN.NEW_MESSAGES' | translate }}</span>
                <span class="value">{{ messageCount }}</span>
              </div>
            </div>

            <div class="stat-box">
              <div class="icon-wrap bg-blue">📈</div>
              <div class="stat-info">
                <span class="label">{{ 'ADMIN.TOTAL_VISITS' | translate }}</span>
                <span class="value">{{ totalVisits }}</span>
              </div>
            </div>
          </div>

          <!-- Main Grid -->
          <div class="main-grid">
            <!-- Messages Card -->
            <div class="portal-card">
              <div class="card-top">
                <h3>{{ 'ADMIN.RECENT_MESSAGES' | translate }}</h3>
                <a routerLink="/admin/messages" class="text-link">{{ 'ADMIN.VIEW_ALL' | translate }}</a>
              </div>
              <div class="card-body">
                <div class="msg-feed">
                  <div class="msg-row" *ngFor="let msg of recentMessages">
                    <div class="msg-avatar">{{ msg.name[0] }}</div>
                    <div class="msg-details">
                      <div class="msg-head">
                        <span class="user">{{ msg.name }}</span>
                        <span class="time">{{ msg.createdAt | date:'shortTime' }}</span>
                      </div>
                      <p class="preview">{{ msg.message | slice:0:90 }}...</p>
                    </div>
                  </div>
                  <div class="no-data" *ngIf="recentMessages.length === 0">
                    {{ 'ADMIN.NO_MESSAGES' | translate }}
                  </div>
                </div>
              </div>
            </div>

            <!-- Insights / Quick Links -->
            <div class="portal-card side">
              <div class="card-top">
                <h3>{{ 'ADMIN.STATS_INSIGHTS' | translate }}</h3>
              </div>
              <div class="card-body">
                <div class="insight-item">
                  <span class="key">{{ 'ADMIN.BUSIEST_DAY' | translate }}</span>
                  <span class="val">{{ maxVisitsDay | date:'MMM d' }}</span>
                </div>
                <div class="insight-item">
                  <span class="key">{{ 'ADMIN.TOP_PAGE' | translate }}</span>
                  <span class="val">{{ mostVisitedPage }}</span>
                </div>

                <div class="spacer-line"></div>

                <div class="quick-links-sect">
                  <h4>{{ 'ADMIN.QUICK_ACTIONS' | translate }}</h4>
                  <div class="links-list">
                    <a routerLink="/admin/articles/new" class="link-pill">📝 {{ 'ADMIN.NEW_ARTICLE' | translate }}</a>
                    <a routerLink="/admin/products/new" class="link-pill">📦 {{ 'ADMIN.NEW_PRODUCT' | translate }}</a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
  `,
  styles: [`
    .dashboard-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 40px;
      h1 { font-size: 1.8rem; font-weight: 800; color: #1a4d2e; margin: 0; }
      p { color: #636e72; font-size: 1rem; margin-top: 5px; }
      
      .btn-primary {
        background: #1a4d2e;
        color: #fff;
        border: none;
        padding: 12px 24px;
        border-radius: 12px;
        font-weight: 700;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 8px;
        transition: all 0.3s;
        box-shadow: 0 4px 10px rgba(26, 77, 46, 0.15);
        &:hover { background: #143b23; transform: translateY(-2px); }
      }
    }

    .stats-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 25px;
      margin-bottom: 40px;
    }

    .stat-box {
      background: #fff;
      padding: 25px;
      border-radius: 20px;
      display: flex;
      align-items: center;
      gap: 20px;
      border: 1px solid #edf2f0;
      box-shadow: 0 2px 10px rgba(0,0,0,0.02);
      
      .icon-wrap {
        width: 60px; height: 60px;
        border-radius: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.5rem;
        &.bg-green { background: #e8f5e9; color: #2e7d32; }
        &.bg-amber { background: #fff8e1; color: #ff8f00; }
        &.bg-teal { background: #e0f2f1; color: #00897b; }
        &.bg-blue { background: #e3f2fd; color: #1976d2; }
      }

      .stat-info {
        .label { display: block; font-size: 0.85rem; color: #636e72; font-weight: 600; margin-bottom: 4px; }
        .value { display: block; font-size: 1.5rem; font-weight: 800; color: #1a4d2e; }
      }
    }

    .main-grid {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 30px;
    }

    .portal-card {
      background: #fff;
      border-radius: 24px;
      border: 1px solid #edf2f0;
      box-shadow: 0 4px 20px rgba(0,0,0,0.03);
      padding: 30px;

      .card-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 25px;
        h3 { font-size: 1.2rem; font-weight: 800; color: #1a4d2e; margin: 0; }
        .text-link { color: #ff9f43; font-weight: 700; font-size: 0.9rem; text-decoration: none; &:hover { text-decoration: underline; } }
      }
    }

    .msg-feed {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .msg-row {
      display: flex;
      gap: 15px;
      padding-bottom: 20px;
      border-bottom: 1px solid #f8f9f8;
      &:last-child { border-bottom: none; padding-bottom: 0; }

      .msg-avatar {
        width: 45px; height: 45px;
        background: #f1f8f4;
        color: #1a4d2e;
        border-radius: 14px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 800;
        font-size: 1rem;
      }

      .msg-details {
        flex: 1;
        .msg-head { display: flex; justify-content: space-between; margin-bottom: 5px; }
        .user { font-weight: 700; color: #1a4d2e; font-size: 0.95rem; }
        .time { font-size: 0.75rem; color: #b2bec3; }
        .preview { font-size: 0.9rem; color: #636e72; margin: 0; line-height: 1.5; }
      }
    }

    .insight-item {
      display: flex;
      justify-content: space-between;
      margin-bottom: 15px;
      .key { color: #636e72; font-weight: 600; font-size: 0.9rem; }
      .val { color: #1a4d2e; font-weight: 700; font-size: 0.95rem; }
    }

    .spacer-line { height: 1px; background: #edf2f0; margin: 25px 0; }

    .quick-links-sect {
      h4 { font-size: 1rem; font-weight: 700; color: #1a4d2e; margin-bottom: 15px; }
      .links-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
        .link-pill {
          padding: 12px 18px;
          background: #f8faf9;
          color: #1a4d2e;
          text-decoration: none;
          border-radius: 12px;
          font-weight: 600;
          font-size: 0.85rem;
          border: 1px solid #edf2f0;
          transition: all 0.2s;
          &:hover { background: #fff; border-color: #1a4d2e; transform: translateX(5px); }
        }
      }
    }

    .no-data { text-align: center; color: #b2bec3; padding: 40px; font-style: italic; }

    @media (max-width: 1200px) {
      .main-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class DashboardComponent implements OnInit {
  productCount = 0;
  eventCount = 0;
  messageCount = 0;
  totalVisits = 0;
  maxVisitsDay: string | undefined;
  maxVisitsCount = 0;
  mostVisitedPage: string | undefined;
  mostVisitedPageCount = 0;
  recentMessages: any[] = [];

  constructor(
    private productService: ProductService,
    private contactService: ContactService,
    private dashboardService: DashboardService
  ) { }

  ngOnInit(): void {
    this.productService.getAll().subscribe(data => this.productCount = data.totalCount);
    this.contactService.getAll().subscribe(data => {
      this.messageCount = data.length;
      this.recentMessages = data.slice(0, 5);
    });
    this.dashboardService.getStats().subscribe(stats => {
      this.totalVisits = stats.totalVisits;
      this.maxVisitsDay = stats.maxVisitsDay;
      this.maxVisitsCount = stats.maxVisitsCount;
      this.mostVisitedPage = stats.mostVisitedPage;
      this.mostVisitedPageCount = stats.mostVisitedPageCount;
    });
  }
}

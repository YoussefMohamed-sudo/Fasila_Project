import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NewsletterService } from '../../core/services/newsletter.service';
import { NewsletterSubscriber } from '../../models';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-admin-newsletter-list',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslateModule],
  template: `
    <div class="admin-page">
      <div class="admin-page-header">
        <div class="header-content">
          <h1>{{ 'ADMIN.NEWSLETTER_MANAGEMENT' | translate }}</h1>
          <p>{{ 'ADMIN.NEWSLETTER_MANAGEMENT_SUBTITLE' | translate }}</p>
        </div>
        <div class="header-actions">
          <button class="btn-admin btn-primary" (click)="exportSubscribers()">
            <i class="fas fa-file-export"></i>
            {{ 'ADMIN.EXPORT_SUBSCRIBERS' | translate }}
          </button>
        </div>
      </div>

      <div class="admin-card">
        <div class="card-body">
          <div class="admin-table-container">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>{{ 'ADMIN.EMAIL' | translate }}</th>
                  <th>{{ 'ADMIN.SUBSCRIBED_DATE' | translate }}</th>
                  <th>{{ 'ADMIN.STATUS' | translate }}</th>
                  <th width="150" class="text-right">{{ 'ADMIN.ACTIONS' | translate }}</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let subscriber of paginatedSubscribers">
                  <td [attr.data-label]="'ADMIN.EMAIL' | translate">
                    <div class="item-info">
                      <span class="item-title">{{ subscriber.email }}</span>
                      <span class="item-id">ID: #{{ subscriber.id }}</span>
                    </div>
                  </td>
                  <td [attr.data-label]="'ADMIN.DATE' | translate">
                    <div class="date-text">
                      <i class="far fa-calendar-alt"></i>
                      {{ subscriber.createdAt | date:'mediumDate' }}
                    </div>
                  </td>
                  <td [attr.data-label]="'ADMIN.STATUS' | translate">
                    <span class="status-badge" [class.status-active]="subscriber.isActive" [class.status-inactive]="!subscriber.isActive">
                      <i class="fas" [class.fa-check-circle]="subscriber.isActive" [class.fa-times-circle]="!subscriber.isActive"></i>
                      {{ subscriber.isActive ? ('ADMIN.ACTIVE' | translate) : ('ADMIN.INACTIVE' | translate) }}
                    </span>
                  </td>
                  <td class="text-right" [attr.data-label]="'ADMIN.ACTIONS' | translate">
                    <div class="action-btns">
                      <button 
                        class="btn-icon btn-delete" 
                        (click)="deleteSubscriber(subscriber.id)" 
                        [title]="'ADMIN.DELETE' | translate"
                      >
                        <i class="fas fa-trash-alt"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>

            <div class="admin-empty-state" *ngIf="subscribers.length === 0">
              <div class="empty-icon text-muted">
                <i class="fas fa-mail-bulk"></i>
              </div>
              <h3>{{ 'ADMIN.NO_SUBSCRIBERS_FOUND' | translate }}</h3>
              <p>{{ 'ADMIN.NO_SUBSCRIBERS_DESC' | translate }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Pagination -->
      <div class="admin-pagination" *ngIf="totalPages > 1">
        <button [disabled]="currentPage === 1" (click)="onPageChange(currentPage - 1)">
          <i class="fas fa-chevron-left" *ngIf="!translate.currentLang.includes('ar')"></i>
          <i class="fas fa-chevron-right" *ngIf="translate.currentLang.includes('ar')"></i>
        </button>
        <button 
          *ngFor="let page of getPages()" 
          [class.active]="page === currentPage" 
          (click)="onPageChange(page)"
        >
          {{ page }}
        </button>
        <button [disabled]="currentPage === totalPages" (click)="onPageChange(currentPage + 1)">
          <i class="fas fa-chevron-right" *ngIf="!translate.currentLang.includes('ar')"></i>
          <i class="fas fa-chevron-left" *ngIf="translate.currentLang.includes('ar')"></i>
        </button>
      </div>
    </div>
  `,
  styles: [`
    @use '../styles/admin-shared' as *;

    .item-id {
      font-family: 'SF Mono', 'Monaco', 'Inconsolata', monospace;
      background: var(--admin-light-green);
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      display: inline-block;
      width: fit-content;
    }

    .date-text {
      font-size: 0.9rem;
      color: var(--admin-text-light);
      display: flex;
      align-items: center;
      gap: 6px;
      i { color: var(--admin-primary); }
    }

    .action-btns {
      display: flex;
      gap: 0.75rem;
      justify-content: flex-end;
    }
  `]
})
export class AdminNewsletterListComponent implements OnInit {
  subscribers: NewsletterSubscriber[] = [];
  paginatedSubscribers: NewsletterSubscriber[] = [];

  // Pagination
  currentPage = 1;
  pageSize = 10;
  totalItems = 0;
  totalPages = 0;

  constructor(private newsletterService: NewsletterService, public translate: TranslateService) { }

  ngOnInit(): void {
    this.loadSubscribers();
  }

  loadSubscribers() {
    this.newsletterService.getAll().subscribe(subscribers => {
      this.subscribers = subscribers;
      this.updatePagination();
    });
  }

  updatePagination() {
    this.totalItems = this.subscribers.length;
    this.totalPages = Math.ceil(this.totalItems / this.pageSize);
    if (this.currentPage > this.totalPages) this.currentPage = this.totalPages || 1;

    const start = (this.currentPage - 1) * this.pageSize;
    this.paginatedSubscribers = this.subscribers.slice(start, start + this.pageSize);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  onPageChange(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updatePagination();
    }
  }

  getPages(): number[] {
    const pages = [];
    for (let i = 1; i <= this.totalPages; i++) {
      pages.push(i);
    }
    return pages;
  }

  deleteSubscriber(id: number) {
    if (confirm(this.translate.instant('ADMIN.DELETE_SUBSCRIBER_CONFIRM'))) {
      this.newsletterService.delete(id).subscribe(() => {
        this.loadSubscribers();
      });
    }
  }

  exportSubscribers() {
    if (this.subscribers.length === 0) return;

    const headers = ['ID', 'Email', 'Is Active', 'Created At'];
    const rows = this.subscribers.map(sub => [
      sub.id,
      sub.email,
      sub.isActive ? 'Yes' : 'No',
      new Date(sub.createdAt).toLocaleDateString()
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', 'newsletter_subscribers.csv');
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }
}

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FaqService, FAQ } from '../../services/faq.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin-faq-list',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslateModule, FormsModule],
  template: `
    <div class="admin-container">
      <header class="admin-header">
        <div class="header-text">
          <h1>{{ 'ADMIN.FAQS_MANAGEMENT' | translate }}</h1>
          <p>{{ 'ADMIN.FAQS_MANAGEMENT_SUBTITLE' | translate }}</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-primary" routerLink="/admin/faqs/new">
            {{ 'ADMIN.ADD_NEW_FAQ' | translate }}
          </button>
        </div>
      </header>

      <div class="card glass animate-slide-up">
        <div class="card-header">
          <div class="card-header-actions">
            <div class="admin-search-bar">
              <input 
                type="text" 
                [(ngModel)]="searchTerm" 
                (input)="filterFaqs()" 
                placeholder="{{ 'ADMIN.SEARCH_FAQS' | translate }}"
              >
              <i class="fas fa-search search-icon"></i>
            </div>
          </div>
        </div>

        <div class="card-body">
          <div class="admin-table-container">
            <table class="admin-table">
              <thead>
                <tr>
                  <th width="100">{{ 'ADMIN.DISPLAY_ORDER' | translate }}</th>
                  <th>{{ 'ADMIN.QUESTION' | translate }}</th>
                  <th>{{ 'ADMIN.ANSWER' | translate }}</th>
                  <th width="120">{{ 'ADMIN.STATUS' | translate }}</th>
                  <th width="120" class="text-right">{{ 'ADMIN.ACTIONS' | translate }}</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let faq of paginatedFaqs">
                  <td [attr.data-label]="'ADMIN.DISPLAY_ORDER' | translate">
                    <span class="order-badge">{{ faq.displayOrder || 0 }}</span>
                  </td>
                  <td [attr.data-label]="'ADMIN.QUESTION' | translate">
                    <div class="item-info">
                      <span class="item-title" *ngIf="translate.currentLang === 'ar'">{{ faq.questionAr }}</span>
                      <span class="item-title" *ngIf="translate.currentLang !== 'ar'">{{ faq.questionEn }}</span>
                      <span class="item-id">ID: #{{ faq.id }}</span>
                    </div>
                  </td>
                  <td [attr.data-label]="'ADMIN.ANSWER' | translate">
                    <span class="answer-preview" *ngIf="translate.currentLang === 'ar'">{{ truncateText(faq.answerAr, 80) }}</span>
                    <span class="answer-preview" *ngIf="translate.currentLang !== 'ar'">{{ truncateText(faq.answerEn, 80) }}</span>
                  </td>
                  <td [attr.data-label]="'ADMIN.STATUS' | translate">
                    <span class="status-badge" [class.status-active]="faq.isActive !== false" [class.status-inactive]="faq.isActive === false">
                      <i class="fas" [class.fa-check-circle]="faq.isActive !== false" [class.fa-times-circle]="faq.isActive === false"></i>
                      {{ (faq.isActive !== false ? 'ADMIN.ACTIVE' : 'ADMIN.INACTIVE') | translate }}
                    </span>
                  </td>
                  <td class="text-right" [attr.data-label]="'ADMIN.ACTIONS' | translate">
                    <div class="action-btns">
                      <button 
                        class="btn-icon btn-edit" 
                        [routerLink]="['/admin/faqs/edit', faq.id]" 
                        [title]="'ADMIN.EDIT' | translate"
                      >
                        <i class="fas fa-edit"></i>
                      </button>
                      <button 
                        class="btn-icon btn-delete" 
                        (click)="deleteFaq(faq.id)" 
                        [title]="'ADMIN.DELETE' | translate"
                      >
                        <i class="fas fa-trash-alt"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>

            <div class="admin-empty-state" *ngIf="filteredFaqs.length === 0">
              <div class="empty-icon text-muted">
                <i class="fas fa-question-circle"></i>
              </div>
              <h3>{{ 'ADMIN.NO_FAQS_FOUND' | translate }}</h3>
              <p>{{ 'ADMIN.NO_FAQS_DESC' | translate }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Pagination UI -->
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

    .admin-container { padding: 20px; }
    
    .admin-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 30px;
      
      .header-text {
        h1 { margin: 0; font-size: 2rem; color: var(--primary-dark); }
        p { color: var(--text-light); margin: 5px 0 0; }
      }
    }

    .order-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      border-radius: 8px;
      background: rgba(132, 204, 22, 0.1);
      color: var(--primary-color);
      font-weight: 700;
      font-size: 0.9rem;
    }

    .item-id {
      font-family: inherit;
      font-size: 0.75rem;
      background: #f1f5f9;
      color: #64748b;
      padding: 0.15rem 0.5rem;
      border-radius: 4px;
      margin-top: 4px;
      display: inline-block;
    }

    .answer-preview {
      color: var(--text-light);
      font-size: 0.9rem;
      line-height: 1.5;
    }

    .action-btns {
      display: flex;
      gap: 0.5rem;
      justify-content: flex-end;
    }

    .glass {
      background: rgba(255, 255, 255, 0.7);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border: 1px solid rgba(255, 255, 255, 0.3);
    }

    @keyframes slideUp {
      from { opacity: 0; transform: translateY(30px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .animate-slide-up {
      animation: slideUp 0.8s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
  `]
})
export class AdminFaqListComponent implements OnInit {
  faqs: FAQ[] = [];
  filteredFaqs: FAQ[] = [];
  paginatedFaqs: FAQ[] = [];
  searchTerm = '';

  // Pagination
  currentPage = 1;
  pageSize = 10;
  totalPages = 0;
  totalItems = 0;

  constructor(private faqService: FaqService, public translate: TranslateService) { }

  ngOnInit(): void {
    this.loadFaqs();
  }

  loadFaqs() {
    this.faqService.getAll().subscribe(data => {
      // Sort by display order
      this.faqs = data.sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
      this.filterFaqs();
    });
  }

  filterFaqs() {
    if (!this.searchTerm) {
      this.filteredFaqs = [...this.faqs];
    } else {
      const term = this.searchTerm.toLowerCase();
      this.filteredFaqs = this.faqs.filter(f =>
        (f.questionAr?.toLowerCase().includes(term)) ||
        (f.questionEn?.toLowerCase().includes(term)) ||
        (f.answerAr?.toLowerCase().includes(term)) ||
        (f.answerEn?.toLowerCase().includes(term))
      );
    }

    this.totalItems = this.filteredFaqs.length;
    this.totalPages = Math.max(1, Math.ceil(this.totalItems / this.pageSize));

    // Ensure current page is within bounds
    if (this.currentPage > this.totalPages) this.currentPage = this.totalPages;
    if (this.currentPage < 1) this.currentPage = 1;

    this.updatePaginatedFaqs();
  }

  updatePaginatedFaqs() {
    const start = (this.currentPage - 1) * this.pageSize;
    this.paginatedFaqs = this.filteredFaqs.slice(start, start + this.pageSize);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  onPageChange(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updatePaginatedFaqs();
    }
  }

  getPages(): number[] {
    const pages: number[] = [];
    const start = Math.max(1, this.currentPage - 2);
    const end = Math.min(this.totalPages, start + 4);
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  }

  truncateText(text: string, maxLength: number): string {
    if (!text) return '';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  }

  deleteFaq(id: number) {
    if (confirm(this.translate.instant('ADMIN.DELETE_FAQ_CONFIRM'))) {
      this.faqService.delete(id).subscribe(() => {
        this.loadFaqs();
      });
    }
  }
}

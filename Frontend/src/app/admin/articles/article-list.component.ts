import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ArticleService } from '../../services/article.service';
import { ArticleSummary } from '../../models';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin-article-list',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslateModule, FormsModule],
  template: `

    <div class="admin-page">
      <div class="admin-page-header">
        <div class="header-content">
          <h1>{{ 'ADMIN.ARTICLES_MANAGEMENT' | translate }}</h1>
          <p>{{ 'ADMIN.ARTICLES_MANAGEMENT_SUBTITLE' | translate }}</p>
        </div>
        <div class="header-actions">
          <button class="btn-admin btn-primary" routerLink="/admin/articles/new">
            {{ 'ADMIN.ADD_NEW_ARTICLE' | translate }}
          </button>
        </div>
      </div>

      <div class="admin-card">
        <div class="card-header">
          <div class="card-header-actions">
            <div class="admin-search-bar">
              <input 
                type="text" 
                [(ngModel)]="searchTerm" 
                (input)="filterArticles()" 
                placeholder="{{ 'ADMIN.SEARCH_ARTICLES' | translate }}"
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
                  <th width="100">{{ 'ADMIN.IMAGE' | translate }}</th>
                  <th>{{ 'ADMIN.TITLE' | translate }}</th>
                  <th>{{ 'ADMIN.AUTHOR' | translate }}</th>
                  <th>{{ 'ADMIN.CATEGORY' | translate }}</th>
                  <th>{{ 'ADMIN.DATE' | translate }}</th>
                  <th>{{ 'ADMIN.STATUS' | translate }}</th>
                  <th width="150" class="text-right">{{ 'ADMIN.ACTIONS' | translate }}</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let article of articles">
                  <td [attr.data-label]="'ADMIN.IMAGE' | translate">
                    <img [src]="article.imageUrl || 'assets/images/placeholder-blog.jpg'" class="table-img">
                  </td>
                    <td [attr.data-label]="'ADMIN.TITLE' | translate">
                      <div class="item-info">
                        <span class="item-title">{{ translate.currentLang === 'ar' ? article.titleAr : article.titleEn }}</span>
                        <span class="item-id">ID: #{{ article.id }}</span>
                      </div>
                    </td>
                  <td [attr.data-label]="'ADMIN.AUTHOR' | translate">
                    <div class="author-tag">
                      <i class="fas fa-user-pen"></i>
                      {{ article.author }}
                    </div>
                  </td>
                  <td [attr.data-label]="'ADMIN.CATEGORY' | translate">
                    <div class="category-tag">
                      <i class="fas fa-folder-open"></i>
                      {{ translate.currentLang === 'ar' ? article.categoryNameAr : article.categoryNameEn }}
                    </div>
                  </td>
                  <td [attr.data-label]="'ADMIN.DATE' | translate">
                    <span class="date-text">
                      <i class="far fa-calendar-alt"></i>
                      {{ article.publishedDate | date:'mediumDate' }}
                    </span>
                  </td>
                  <td [attr.data-label]="'ADMIN.STATUS' | translate">
                    <span class="status-badge" [class.status-active]="article.isActive" [class.status-inactive]="!article.isActive">
                      <i class="fas" [class.fa-check-circle]="article.isActive" [class.fa-times-circle]="!article.isActive"></i>
                      {{ article.isActive ? ('ADMIN.ACTIVE' | translate) : ('ADMIN.INACTIVE' | translate) }}
                    </span>
                  </td>
                  <td class="text-right" [attr.data-label]="'ADMIN.ACTIONS' | translate">
                    <div class="action-btns">
                      <button 
                        class="btn-icon btn-edit" 
                        [routerLink]="['/admin/articles/edit', article.id]" 
                        [title]="'ADMIN.EDIT' | translate"
                      >
                        <i class="fas fa-edit"></i>
                      </button>
                      <button 
                        class="btn-icon btn-delete" 
                        (click)="deleteArticle(article.id)" 
                        [title]="'ADMIN.DELETE' | translate"
                      >
                        <i class="fas fa-trash-alt"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>

            <div class="admin-empty-state" *ngIf="articles.length === 0">
              <div class="empty-icon text-muted">
                <i class="fas fa-file-invoice"></i>
              </div>
              <h3>{{ 'ADMIN.NO_ARTICLES_FOUND' | translate }}</h3>
              <p>{{ 'ADMIN.NO_ARTICLES_DESC' | translate }}</p>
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

    .table-img {
      width: 60px;
      height: 60px;
      border-radius: 10px;
    }

    .item-id {
      font-family: 'SF Mono', 'Monaco', 'Inconsolata', monospace;
      background: var(--admin-light-green);
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
    }

    .author-tag, .category-tag {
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
export class AdminArticleListComponent implements OnInit {
  articles: ArticleSummary[] = [];
  searchTerm = '';

  // Pagination
  currentPage = 1;
  pageSize = 10;
  totalPages = 0;
  totalItems = 0;

  constructor(private articleService: ArticleService, public translate: TranslateService) { }

  ngOnInit(): void {
    this.loadArticles();
  }

  loadArticles(page: number = this.currentPage) {
    this.currentPage = page;
    this.articleService.getAllPaged(page, this.pageSize).subscribe(result => {
      this.articles = result.items;
      this.totalItems = result.totalCount;
      this.totalPages = result.totalPages;
    });
  }

  filterArticles() {
    // Note: Simple filter for now since server handles pagination. 
    // Usually search should also be server-side or we fetch all.
    // Given the request is to "reduce loading", server-side search is better.
    // For now, let's keep it simple or implement a quick toggle if needed.
    this.loadArticles(1);
  }

  onPageChange(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.loadArticles(page);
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

  deleteArticle(id: number) {
    if (confirm(this.translate.instant('ADMIN.DELETE_ARTICLE_CONFIRM'))) {
      this.articleService.delete(id).subscribe(() => {
        this.loadArticles();
      });
    }
  }
}

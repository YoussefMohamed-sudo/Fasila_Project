import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CategoryService } from '../../services/category.service';
import { Category, CategoryType } from '../../models';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-admin-category-list',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslateModule],
  template: `
    <div class="admin-page">
      <div class="admin-page-header">
        <div class="header-content">
          <h1>{{ 'ADMIN.CATEGORY_MANAGEMENT' | translate }}</h1>
          <p>{{ 'ADMIN.CATEGORY_MANAGEMENT_SUBTITLE' | translate }}</p>
        </div>
        <div class="header-actions">
          <button class="btn-admin btn-primary" routerLink="/admin/categories/new">
            {{ 'ADMIN.ADD_NEW_CATEGORY' | translate }}
          </button>
        </div>
      </div>

      <div class="admin-card">
        <div class="card-body">
          <div class="admin-table-container">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>{{ 'ADMIN.NAME' | translate }}</th>
                  <th>{{ 'ADMIN.CATEGORY_TYPE' | translate }}</th>
                  <th>{{ 'ADMIN.PARENT_CATEGORY' | translate }}</th>
                  <th>{{ 'ADMIN.SUBCATEGORIES' | translate }}</th>
                  <th width="150" class="text-right">{{ 'ADMIN.ACTIONS' | translate }}</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let category of paginatedCategories">
                  <td [attr.data-label]="'ADMIN.NAME' | translate">
                    <div class="item-info">
                      <span class="item-title">{{ translate.currentLang === 'ar' ? category.nameAr : category.nameEn }}</span>
                      <span class="item-id">ID: #{{ category.id }}</span>
                    </div>
                  </td>
                  <td [attr.data-label]="'ADMIN.CATEGORY_TYPE' | translate">
                    <span class="status-badge" [ngClass]="getTypeClass(category.type)">
                      <i class="fas" [ngClass]="getTypeIcon(category.type)"></i>
                      {{ getTypeName(category.type) | translate }}
                    </span>
                  </td>
                  <td [attr.data-label]="'ADMIN.PARENT_CATEGORY' | translate">
                    <span *ngIf="category.parentCategoryId" class="category-tag">
                      <i class="fas fa-level-up-alt fa-rotate-90"></i>
                      {{ 'ADMIN.SUBCATEGORY_LABEL' | translate }}
                    </span>
                    <span *ngIf="!category.parentCategoryId" class="category-tag main">
                      <i class="fas fa-project-diagram"></i>
                      {{ 'ADMIN.MAIN_CATEGORY_LABEL' | translate }}
                    </span>
                  </td>
                  <td [attr.data-label]="'ADMIN.SUBCATEGORIES' | translate">
                    <span class="item-count" *ngIf="category.subCategories.length">
                      <i class="fas fa-sitemap"></i>
                      {{ category.subCategories.length }} {{ 'ADMIN.ITEMS_COUNT' | translate }}
                    </span>
                    <span *ngIf="!category.subCategories.length" class="text-lighter">-</span>
                  </td>
                  <td class="text-right" [attr.data-label]="'ADMIN.ACTIONS' | translate">
                    <div class="action-btns">
                      <button 
                        class="btn-icon btn-edit" 
                        [routerLink]="['/admin/categories/edit', category.id]" 
                        [title]="'ADMIN.EDIT' | translate"
                      >
                        <i class="fas fa-edit"></i>
                      </button>
                      <button 
                        class="btn-icon btn-delete" 
                        (click)="deleteCategory(category.id)" 
                        [title]="'ADMIN.DELETE' | translate"
                      >
                        <i class="fas fa-trash-alt"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>

            <div class="admin-empty-state" *ngIf="paginatedCategories.length === 0">
              <div class="empty-icon text-muted">
                <i class="fas fa-folder-open"></i>
              </div>
              <h3>{{ 'ADMIN.NO_CATEGORIES_FOUND' | translate }}</h3>
              <p>{{ 'ADMIN.NO_CATEGORIES_DESC' | translate }}</p>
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

    .item-id {
      font-family: 'SF Mono', 'Monaco', 'Inconsolata', monospace;
      background: var(--admin-light-green);
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      display: inline-block;
      width: fit-content;
    }

    .category-tag {
      background: #f1f8f4;
      color: var(--admin-primary);
      padding: 5px 12px;
      border-radius: var(--admin-radius-sm);
      font-weight: 700;
      font-size: var(--admin-font-size-sm);
      display: inline-flex;
      align-items: center;
      gap: 6px;

      &.main {
        background: #e0f2f1;
        color: #00796b;
      }
    }

    .item-count {
      font-size: var(--admin-font-size-sm);
      color: var(--admin-text-light);
      display: flex;
      align-items: center;
      gap: 6px;
      font-weight: 600;
    }

    .status-badge {
      &.product { background: var(--admin-success-bg); color: var(--admin-success); }
      &.article { background: var(--admin-info-bg); color: var(--admin-info); }
      &.event { background: var(--admin-warning-bg); color: var(--admin-warning); }
      
      i { margin-right: 6px; }
      [dir="rtl"] & i { margin-right: 0; margin-left: 6px; }
    }

    .action-btns {
      display: flex;
      gap: 0.75rem;
      justify-content: flex-end;
    }
  `]
})
export class AdminCategoryListComponent implements OnInit {
  categories: Category[] = [];
  paginatedCategories: Category[] = [];
  currentPage = 1;
  pageSize = 10;
  totalItems = 0;
  totalPages = 0;

  constructor(private categoryService: CategoryService, public translate: TranslateService) { }

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories() {
    this.categoryService.getAll().subscribe(categories => {
      this.categories = categories;
      this.updatePagination();
    });
  }

  updatePagination() {
    this.totalItems = this.categories.length;
    this.totalPages = Math.ceil(this.totalItems / this.pageSize);
    if (this.currentPage > this.totalPages) this.currentPage = this.totalPages || 1;

    const start = (this.currentPage - 1) * this.pageSize;
    this.paginatedCategories = this.categories.slice(start, start + this.pageSize);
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

  deleteCategory(id: number) {
    if (confirm(this.translate.instant('ADMIN.DELETE_CATEGORY_CONFIRM'))) {
      this.categoryService.delete(id).subscribe(() => {
        this.loadCategories();
      });
    }
  }

  getTypeName(type: CategoryType): string {
    switch (type) {
      case CategoryType.Product: return 'ADMIN.TYPE_PRODUCT';
      case CategoryType.Article: return 'ADMIN.TYPE_ARTICLE';
      default: return '';
    }
  }

  getTypeIcon(type: CategoryType): string {
    switch (type) {
      case CategoryType.Product: return 'fa-box';
      case CategoryType.Article: return 'fa-file-alt';
      default: return 'fa-folder';
    }
  }

  getTypeClass(type: CategoryType): string {
    switch (type) {
      case CategoryType.Product: return 'product';
      case CategoryType.Article: return 'article';
      default: return '';
    }
  }
}

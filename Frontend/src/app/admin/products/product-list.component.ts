import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { Product, ProductSummary } from '../../models';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-admin-product-list',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslateModule, FormsModule],
  template: `
    <div class="admin-page">
      <div class="admin-page-header">
        <div class="header-content">
          <h1>{{ 'ADMIN.PRODUCT_MANAGEMENT' | translate }}</h1>
          <p>{{ 'ADMIN.PRODUCT_MANAGEMENT_SUBTITLE' | translate }}</p>
        </div>
        <div class="header-actions">
          <button class="btn-admin btn-primary" routerLink="/admin/products/new">
            {{ 'ADMIN.ADD_NEW_PRODUCT' | translate }}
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
                (input)="filterProducts()"
                placeholder="{{ 'ADMIN.SEARCH_PRODUCTS' | translate }}"
              />
              <i class="fas fa-search search-icon"></i>
            </div>
            <!-- Add other filters here if needed later -->
          </div>
        </div>

        <div class="card-body">
          <div class="admin-table-container">
            <table class="admin-table">
              <thead>
                <tr>
                  <th width="100">{{ 'ADMIN.IMAGE' | translate }}</th>
                  <th>{{ 'ADMIN.NAME' | translate }}</th>
                  <th>{{ 'ADMIN.CATEGORY' | translate }}</th>
                  <th>{{ 'ADMIN.PRICE' | translate }}</th>
                  <th>{{ 'ADMIN.STOCK_QUANTITY' | translate }}</th>
                  <th>{{ 'ADMIN.STATUS' | translate }}</th>
                  <th width="150" class="text-right">{{ 'ADMIN.ACTIONS' | translate }}</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let product of filteredProducts">
                  <td [attr.data-label]="'ADMIN.IMAGE' | translate">
                    <img 
                      [src]="product.imageUrl || 'assets/images/placeholder-product.jpg'" 
                      [alt]="translate.currentLang === 'ar' ? product.nameAr : product.nameEn" 
                      class="table-img"
                    />
                  </td>
                  <td [attr.data-label]="'ADMIN.NAME' | translate">
                    <div class="item-info">
                      <span class="item-title">{{ translate.currentLang === 'ar' ? product.nameAr : product.nameEn }}</span>
                      <span class="item-id">ID: #{{ product.id }}</span>
                    </div>
                  </td>
                  <td [attr.data-label]="'ADMIN.CATEGORY' | translate">
                    <span class="category-tag">
                      <i class="fas fa-folder-open"></i>
                      {{ translate.currentLang === 'ar' ? product.categoryNameAr : product.categoryNameEn }}
                    </span>
                  </td>
                  <td [attr.data-label]="'ADMIN.PRICE' | translate">
                    <span class="price-amount">{{ product.price }} {{ 'PRODUCT_DETAILS.SR' | translate }}</span>
                  </td>
                  <td [attr.data-label]="'ADMIN.STOCK_QUANTITY' | translate">
                    <span class="stock-count" [class.low-stock]="product.stockQuantity < 10 && product.stockQuantity > 0" [class.out-of-stock]="product.stockQuantity === 0">
                      {{ product.stockQuantity }}
                    </span>
                  </td>
                  <td [attr.data-label]="'ADMIN.STATUS' | translate">
                    <span class="status-badge" [class.status-active]="product.isActive" [class.status-inactive]="!product.isActive">
                      <i class="fas" [class.fa-check-circle]="product.isActive" [class.fa-times-circle]="!product.isActive"></i>
                      {{ product.isActive ? ('ADMIN.ACTIVE' | translate) : ('ADMIN.INACTIVE' | translate) }}
                    </span>
                  </td>
                  <td class="text-right" [attr.data-label]="'ADMIN.ACTIONS' | translate">
                    <div class="action-btns">
                      <button 
                        class="btn-icon btn-edit" 
                        [routerLink]="['/admin/products/edit', product.id]" 
                        [title]="'ADMIN.EDIT' | translate"
                      >
                        <i class="fas fa-edit"></i>
                      </button>
                      <button 
                        class="btn-icon btn-delete" 
                        (click)="deleteProduct(product.id)" 
                        [title]="'ADMIN.DELETE' | translate"
                      >
                        <i class="fas fa-trash-alt"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>

            <div class="admin-empty-state" *ngIf="filteredProducts.length === 0">
              <div class="empty-icon text-muted">
                <i class="fas fa-box-open"></i>
              </div>
              <h3>{{ 'ADMIN.NO_PRODUCTS_FOUND' | translate }}</h3>
              <p>{{ 'ADMIN.NO_PRODUCTS_DESC' | translate }}</p>
            </div>
          </div>
        </div>
      </div>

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
      object-fit: cover;
    }

    .item-id {
      font-family: 'SF Mono', 'Monaco', 'Inconsolata', monospace;
      background: var(--admin-light-green);
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      display: inline-block;
      width: fit-content;
    }

    .category-tag {
      background: linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(6, 95, 70, 0.1));
      color: var(--admin-dark-green);
      padding: 0.5rem 1rem;
      border-radius: 8px;
      font-weight: 600;
      font-size: 0.9rem;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      border: 1px solid var(--admin-secondary-bg);
      
      i {
        font-size: 0.9rem;
        color: var(--admin-primary);
      }
    }

    .action-btns {
      display: flex;
      gap: 0.75rem;
      justify-content: flex-end;
    }

    .price-amount {
      font-weight: 800;
      color: var(--admin-dark-green);
    }

    .stock-count {
      font-weight: 700;
      padding: 4px 12px;
      border-radius: 20px;
      background: #f1f5f9;
      color: #64748b;
      
      &.low-stock {
        background: #fff7ed;
        color: #f97316;
      }
      
      &.out-of-stock {
        background: #fef2f2;
        color: #ef4444;
      }
    }
  `]
})
export class AdminProductListComponent implements OnInit {
  products: ProductSummary[] = [];
  filteredProducts: ProductSummary[] = [];
  searchTerm: string = '';
  currentPage = 1;
  pageSize = 10;
  totalItems = 0;
  totalPages = 0;

  constructor(
    private productService: ProductService,
    public translate: TranslateService
  ) { }

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(page: number = this.currentPage) {
    this.currentPage = page;
    this.productService.getAll(page, this.pageSize).subscribe(result => {
      this.products = result.items;
      this.filteredProducts = result.items;
      this.totalItems = result.totalCount;
      this.totalPages = result.totalPages;
    });
  }

  filterProducts() {
    if (!this.searchTerm.trim()) {
      this.filteredProducts = this.products;
      return;
    }

    const term = this.searchTerm.toLowerCase();
    this.filteredProducts = this.products.filter(product =>
      (product.nameAr?.toLowerCase().includes(term) || product.nameEn?.toLowerCase().includes(term)) ||
      (product.categoryNameAr?.toLowerCase().includes(term) || product.categoryNameEn?.toLowerCase().includes(term))
    );
  }

  onPageChange(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.loadProducts(page);
    }
  }

  getPages(): number[] {
    const pages = [];
    for (let i = 1; i <= this.totalPages; i++) {
      pages.push(i);
    }
    return pages;
  }

  deleteProduct(id: number) {
    if (confirm(this.translate.instant('ADMIN.DELETE_CONFIRM'))) {
      this.productService.delete(id).subscribe(() => {
        this.loadProducts();
      });
    }
  }
}

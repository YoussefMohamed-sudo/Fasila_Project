import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ReviewService } from '../../core/services/review.service';
import { Review } from '../../models';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-admin-review-list',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslateModule, FormsModule],
  template: `
    <div class="admin-page">
      <div class="admin-page-header">
        <div class="header-content">
          <h1>{{ 'ADMIN.REVIEWS' | translate }}</h1>
          <p>{{ 'ADMIN.REVIEWS_SUBTITLE' | translate }}</p>
        </div>
      </div>

      <div class="admin-card">
        <div class="card-header">
          <div class="card-header-actions">
            <div class="admin-search-bar">
              <input 
                type="text" 
                [(ngModel)]="searchTerm" 
                (input)="filterReviews()"
                placeholder="{{ 'ADMIN.SEARCH_REVIEWS' | translate }}"
              />
              <i class="fas fa-search search-icon"></i>
            </div>
            
            <div class="admin-filter-tabs">
              <button [class.active]="filterStatus === 'all'" (click)="setFilter('all')">{{ 'ADMIN.ALL' | translate }}</button>
              <button [class.active]="filterStatus === 'pending'" (click)="setFilter('pending')">{{ 'ADMIN.PENDING' | translate }}</button>
              <button [class.active]="filterStatus === 'approved'" (click)="setFilter('approved')">{{ 'ADMIN.APPROVED' | translate }}</button>
            </div>
          </div>
        </div>

        <div class="card-body">
          <div class="admin-table-container">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>{{ 'REVIEWS.CUSTOMER_NAME' | translate }}</th>
                  <th>{{ 'ADMIN.PRODUCT' | translate }}</th>
                  <th>{{ 'REVIEWS.YOUR_RATING' | translate }}</th>
                  <th>{{ 'REVIEWS.YOUR_COMMENT' | translate }}</th>
                  <th>{{ 'ADMIN.STATUS' | translate }}</th>
                  <th>{{ 'ADMIN.DATE' | translate }}</th>
                  <th width="120" class="text-right">{{ 'ADMIN.ACTIONS' | translate }}</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let review of filteredReviews">
                  <td [attr.data-label]="'REVIEWS.CUSTOMER_NAME' | translate">
                    <div class="item-info">
                      <span class="item-title">{{ review.customerName }}</span>
                      <span class="item-id">{{ review.email }}</span>
                    </div>
                  </td>
                  <td [attr.data-label]="'ADMIN.PRODUCT' | translate">
                    <span class="product-link" [routerLink]="['/products', review.productId]">
                      {{ review.productName }}
                    </span>
                  </td>
                  <td [attr.data-label]="'REVIEWS.YOUR_RATING' | translate">
                    <div class="admin-rating-stars">
                      <i class="fas fa-star" *ngFor="let s of [1,2,3,4,5]" [class.active]="review.rating >= s"></i>
                    </div>
                  </td>
                  <td [attr.data-label]="'REVIEWS.YOUR_COMMENT' | translate">
                    <p class="review-text-snippet" [title]="review.content">{{ review.content }}</p>
                  </td>
                  <td [attr.data-label]="'ADMIN.STATUS' | translate">
                    <span class="status-badge" [class.status-active]="review.isApproved" [class.status-pending]="!review.isApproved">
                      <i class="fas" [class.fa-check-circle]="review.isApproved" [class.fa-clock]="!review.isApproved"></i>
                      {{ review.isApproved ? ('ADMIN.APPROVED' | translate) : ('ADMIN.PENDING' | translate) }}
                    </span>
                    <span *ngIf="review.isFeatured" class="status-badge status-featured ml-2">
                       <i class="fas fa-star"></i> {{ 'ADMIN.FEATURED' | translate }}
                    </span>
                  </td>
                  <td [attr.data-label]="'ADMIN.DATE' | translate">
                    {{ review.createdAt | date:'short' }}
                  </td>
                  <td class="text-right" [attr.data-label]="'ADMIN.ACTIONS' | translate">
                    <div class="action-btns">
                      <button 
                        *ngIf="!review.isApproved"
                        class="btn-icon btn-approve" 
                        (click)="approveReview(review.id)" 
                        [title]="'ADMIN.APPROVE' | translate"
                      >
                        <i class="fas fa-check"></i>
                      </button>
                      <button 
                        *ngIf="review.isApproved"
                        class="btn-icon btn-feature" 
                        [class.active]="review.isFeatured"
                        (click)="toggleFeatured(review.id)" 
                        [title]="'ADMIN.FEATURE' | translate"
                      >
                        <i class="fas fa-star"></i>
                      </button>
                      <button 
                        class="btn-icon btn-delete" 
                        (click)="deleteReview(review.id)" 
                        [title]="'ADMIN.DELETE' | translate"
                      >
                        <i class="fas fa-trash-alt"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>

            <div class="admin-empty-state" *ngIf="filteredReviews.length === 0">
              <div class="empty-icon text-muted">
                <i class="fas fa-comment-slash"></i>
              </div>
              <h3>{{ 'ADMIN.NO_REVIEWS_FOUND' | translate }}</h3>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    @use '../styles/admin-shared' as *;

    .product-link {
      color: var(--admin-primary);
      font-weight: 700;
      cursor: pointer;
      &:hover { text-decoration: underline; }
    }

    .admin-rating-stars {
      color: #cbd5e1;
      font-size: 0.8rem;
      display: flex;
      gap: 2px;
      .active { color: #f59e0b; }
    }

    .review-text-snippet {
      max-width: 250px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      margin: 0;
      font-size: 0.9rem;
      color: #64748b;
    }

    .status-pending {
      background: #fef3c7;
      color: #92400e;
    }

    .admin-filter-tabs {
      display: flex;
      gap: 10px;
      button {
        padding: 6px 16px;
        border-radius: 20px;
        border: 1px solid #e2e8f0;
        background: white;
        font-size: 0.85rem;
        font-weight: 600;
        cursor: pointer;
        transition: 0.3s;
        &.active {
          background: var(--admin-primary);
          color: white;
          border-color: var(--admin-primary);
        }
      }
    }

    .btn-approve {
      color: #10b981;
      &:hover { background: #f0fdf4; }
    }

    .btn-feature {
      color: #94a3b8;
      &.active { color: #f59e0b; }
      &:hover { background: #fffbeb; }
    }

    .status-featured {
      background: #fffbeb;
      color: #b45309;
      margin-inline-start: 8px;
    }
    
    .ml-2 { margin-inline-start: 8px; }
  `]
})
export class AdminReviewListComponent implements OnInit {
  reviews: Review[] = [];
  filteredReviews: Review[] = [];
  searchTerm: string = '';
  filterStatus: 'all' | 'pending' | 'approved' = 'all';

  constructor(
    private reviewService: ReviewService,
    public translate: TranslateService
  ) { }

  ngOnInit(): void {
    this.loadReviews();
  }

  loadReviews() {
    this.reviewService.getAll().subscribe(reviews => {
      this.reviews = reviews;
      this.applyFilters();
    });
  }

  setFilter(status: 'all' | 'pending' | 'approved') {
    this.filterStatus = status;
    this.applyFilters();
  }

  filterReviews() {
    this.applyFilters();
  }

  applyFilters() {
    let result = this.reviews;

    // Status Filter
    if (this.filterStatus === 'pending') {
      result = result.filter(r => !r.isApproved);
    } else if (this.filterStatus === 'approved') {
      result = result.filter(r => r.isApproved);
    }

    // Search Filter
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      result = result.filter(r => 
        r.customerName.toLowerCase().includes(term) || 
        r.content.toLowerCase().includes(term) ||
        r.productName?.toLowerCase().includes(term) ||
        r.email.toLowerCase().includes(term)
      );
    }

    this.filteredReviews = result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  approveReview(id: number) {
    this.reviewService.approve(id).subscribe(() => {
      this.loadReviews();
    });
  }

  toggleFeatured(id: number) {
    this.reviewService.toggleFeatured(id).subscribe(() => {
      this.loadReviews();
    });
  }

  deleteReview(id: number) {
    if (confirm(this.translate.instant('ADMIN.DELETE_CONFIRM'))) {
      this.reviewService.delete(id).subscribe(() => {
        this.loadReviews();
      });
    }
  }
}

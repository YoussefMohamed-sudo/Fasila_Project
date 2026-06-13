import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ProductService } from '../../core/services/product.service';
import { Product, ProductSummary, Review, CreateReviewDto } from '../../models';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { SeoService } from '../../core/services/seo.service';
import { CartService } from '../../core/services/cart.service';
import { FormsModule } from '@angular/forms';
import { ReviewService } from '../../core/services/review.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslateModule, FormsModule],
  template: `
    <div class="product-details-page-prime" *ngIf="product">
      <div class="container">
        <nav class="breadcrumb-prime">
          <a href="/products">{{ 'NAV.PRODUCTS' | translate }}</a>
          <span class="separator-prime">/</span>
          <span class="current-prime">{{ currentLang === 'ar' ? product.nameAr : product.nameEn }}</span>
        </nav>

        <div class="details-grid-prime">
          <!-- Left Column: Gallery & Rapid Features -->
          <div class="product-gallery-prime animate-on-scroll">
            <div class="main-image-wrapper-prime">
              <div class="main-image-prime">
                <img [src]="activeImage || product.imageUrl || 'assets/images/placeholder-product.jpg'" [alt]="currentLang === 'ar' ? product.nameAr : product.nameEn" class="img-cover">
                <div class="image-overlay-prime" *ngIf="product.isFeatured">
                  <span class="featured-label-prime">
                    {{ 'PRODUCT_DETAILS.FEATURED' | translate }}
                  </span>
                </div>
              </div>
            </div>
            
            <div class="thumbnail-list-prime" *ngIf="allImages.length > 1">
              <div class="thumbnail-prime" 
                   *ngFor="let img of allImages" 
                   [class.active]="activeImage === img"
                   (click)="setActiveImage(img)">
                <img [src]="img" [alt]="currentLang === 'ar' ? product.nameAr : product.nameEn" class="img-cover">
              </div>
            </div>

            <div class="quick-features-prime">
              <div class="q-feature-prime">
                <div class="q-icon-prime"><i class="fas fa-shield-alt"></i></div>
                <div class="q-text-prime">
                  <strong>{{ 'PRODUCT_DETAILS.QUALITY_GUARANTEE' | translate }}</strong>
                  <span>{{ 'PRODUCT_DETAILS.QUALITY_DESC' | translate }}</span>
                </div>
              </div>
              <div class="q-feature-prime">
                <div class="q-icon-prime"><i class="fas fa-truck"></i></div>
                <div class="q-text-prime">
                  <strong>{{ 'PRODUCT_DETAILS.FAST_DELIVERY' | translate }}</strong>
                  <span>{{ 'PRODUCT_DETAILS.DELIVERY_DESC' | translate }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Right Column: Info & Content Sections -->
          <div class="product-info-prime animate-on-scroll">
            <div class="info-header-prime">
              <div class="category-pill-prime">{{ currentLang === 'ar' ? product.categoryNameAr : product.categoryNameEn }}</div>
              <div class="stock-status-prime" [class.in-stock]="true">
                <span class="dot-prime"></span> {{ 'PRODUCT_DETAILS.IN_STOCK' | translate }}
              </div>
            </div>

            <div class="rating-summary-prime" *ngIf="product.reviewCount > 0">
              <div class="stars-prime">
                <i class="fas fa-star" *ngFor="let s of [1,2,3,4,5]" [class.active]="product.averageRating >= s"></i>
                <i class="fas fa-star-half-alt" *ngIf="product.averageRating % 1 !== 0"></i>
              </div>
              <span class="rating-text-prime">
                <strong>{{ product.averageRating }}</strong> 
                ({{ 'REVIEWS.BASED_ON' | translate:{count: product.reviewCount} }})
              </span>
            </div>

            <h1 class="product-title-prime">{{ currentLang === 'ar' ? product.nameAr : product.nameEn }}</h1>
            
            <div class="price-action-prime">
              <div class="price-box-prime">
                <span class="price-label-prime">{{ 'PRODUCT_DETAILS.PRICE' | translate }}</span>
                <div class="price-value-prime">
                  <span class="amount-prime">{{ product.price }}</span>
                  <span class="currency-prime">{{ 'PRODUCT_DETAILS.SR' | translate }}</span>
                </div>
              </div>

              <div class="cart-controls-prime" *ngIf="product.stockQuantity > 0; else outOfStock">
                <div class="quantity-selector-prime">
                  <button (click)="decreaseQty()" [disabled]="quantity <= 1">-</button>
                  <input type="number" [(ngModel)]="quantity" min="1" [max]="product.stockQuantity">
                  <button (click)="increaseQty()" [disabled]="quantity >= product.stockQuantity">+</button>
                </div>
                <button class="btn btn-primary btn-lg" (click)="addToCart()">
                  <i class="fas fa-shopping-cart me-2"></i>
                  {{ 'CART.ADD_TO_CART' | translate }}
                </button>
              </div>
              <ng-template #outOfStock>
                <div class="out-of-stock-prime">
                  <i class="fas fa-exclamation-triangle me-2"></i>
                  {{ 'PRODUCT_DETAILS.OUT_OF_STOCK' | translate }}
                </div>
              </ng-template>
            </div>
            
            <!-- Information Sections -->
            <div class="product-sections-prime">
              <div class="info-section-prime">
                <div class="section-header-prime">
                  <i class="fas fa-info-circle"></i>
                  <h3>{{ 'PRODUCT_DETAILS.DESCRIPTION' | translate }}</h3>
                </div>
                <p class="desc-text-prime">{{ currentLang === 'ar' ? product.descriptionAr : product.descriptionEn }}</p>
              </div>

              <div class="info-section-prime" *ngIf="product.productSpecifications.length">
                <div class="section-header-prime">
                  <i class="fas fa-list-ul"></i>
                  <h3>{{ 'PRODUCT_DETAILS.SPECIFICATIONS' | translate }}</h3>
                </div>
                <div class="spec-list-prime">
                  <div class="spec-item-prime" *ngFor="let spec of product.productSpecifications">
                    <span class="spec-name-prime">{{ currentLang === 'ar' ? spec.nameAr : spec.nameEn }}</span>
                    <span class="spec-value-prime" [innerHTML]="currentLang === 'ar' ? spec.valueAr : spec.valueEn"></span>
                  </div>
                </div>
              </div>

              <div class="info-section-prime" *ngIf="currentLang === 'ar' ? product.usageInstructionsAr : product.usageInstructionsEn">
                <div class="section-header-prime">
                  <i class="fas fa-hand-holding-seedling"></i>
                  <h3>{{ 'PRODUCT_DETAILS.USAGE_INSTRUCTIONS' | translate }}</h3>
                </div>
                <div class="usage-box-prime">
                  <p>{{ currentLang === 'ar' ? product.usageInstructionsAr : product.usageInstructionsEn }}</p>
                </div>
              </div>

              <!-- Reviews Section -->
              <div class="info-section-prime reviews-section-prime" id="reviews">
                <div class="section-header-prime">
                  <i class="fas fa-star"></i>
                  <h3>{{ 'REVIEWS.TITLE' | translate }}</h3>
                </div>

                <!-- Review List -->
                <div class="reviews-list-prime" *ngIf="product.reviews && product.reviews.length > 0; else noReviews">
                  <div class="review-item-prime" *ngFor="let review of product.reviews">
                    <div class="review-user-info">
                      <div class="user-avatar-prime">{{ review.customerName.charAt(0) }}</div>
                      <div class="user-details-prime">
                        <span class="user-name-prime">{{ review.customerName }}</span>
                        <span class="review-date-prime">{{ review.createdAt | date:'mediumDate' }}</span>
                      </div>
                      <div class="review-stars-prime">
                        <i class="fas fa-star" *ngFor="let s of [1,2,3,4,5]" [class.active]="review.rating >= s"></i>
                      </div>
                    </div>
                    <p class="review-content-prime">{{ review.content }}</p>
                  </div>
                </div>
                <ng-template #noReviews>
                  <div class="no-reviews-prime">
                    <i class="far fa-comment-dots"></i>
                    <p>{{ 'REVIEWS.NO_REVIEWS' | translate }}</p>
                  </div>
                </ng-template>

                <!-- Add Review Form -->
                <div class="add-review-form-prime">
                  <h4>{{ 'REVIEWS.WRITE_REVIEW' | translate }}</h4>
                  
                  <div class="rating-select-prime">
                    <span class="rating-label">{{ 'REVIEWS.YOUR_RATING' | translate }}:</span>
                    <div class="stars-input">
                      <i class="fa-star" *ngFor="let s of [1,2,3,4,5]" 
                         [class.fas]="reviewForm.rating >= s" 
                         [class.far]="reviewForm.rating < s"
                         (click)="setFormRating(s)"></i>
                    </div>
                  </div>

                  <div class="form-grid-prime">
                    <div class="form-group-prime">
                      <label>{{ 'REVIEWS.CUSTOMER_NAME' | translate }}</label>
                      <input type="text" [(ngModel)]="reviewForm.customerName" [placeholder]="'REVIEWS.CUSTOMER_NAME' | translate">
                    </div>
                    <div class="form-group-prime">
                      <label>{{ 'REVIEWS.EMAIL' | translate }}</label>
                      <input type="email" [(ngModel)]="reviewForm.email" [placeholder]="'REVIEWS.EMAIL' | translate">
                    </div>
                  </div>

                  <div class="form-group-prime">
                    <label>{{ 'REVIEWS.YOUR_COMMENT' | translate }}</label>
                    <textarea [(ngModel)]="reviewForm.content" [placeholder]="'REVIEWS.PLACEHOLDER' | translate" rows="4"></textarea>
                  </div>

                  <div class="form-footer-prime">
                    <button class="btn btn-primary" (click)="submitReview()" [disabled]="isSubmitting || !reviewForm.content || !reviewForm.rating">
                      <span *ngIf="!isSubmitting">{{ 'REVIEWS.SUBMIT' | translate }}</span>
                      <span *ngIf="isSubmitting"><i class="fas fa-spinner fa-spin"></i></span>
                    </button>
                    <div class="success-msg-prime" *ngIf="reviewSuccess">
                      <i class="fas fa-check-circle"></i> {{ 'REVIEWS.SUCCESS' | translate }}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="cta-actions-prime">
                <a href="/contact" class="btn btn-secondary btn-lg w-100 flex-center">
                  {{ 'HOME.CONTACT_US' | translate }} <i class="fas fa-paper-plane ms-2"></i>
                </a>
                <a href="https://wa.me/201022356064" target="_blank" class="btn btn-outline btn-lg w-100 flex-center">
                  <i class="fab fa-whatsapp me-2"></i> WhatsApp
                </a>
            </div>

            <div class="share-box-prime">
              <span class="share-label-prime">{{ 'PRODUCT_DETAILS.SHARE_PRODUCT' | translate }}</span>
              <div class="share-btns-prime">
                <button (click)="shareOnFacebook()" title="Facebook"><i class="fab fa-facebook-f"></i></button>
                <button (click)="shareOnTwitter()" title="Twitter"><i class="fab fa-twitter"></i></button>
                <button (click)="shareOnLinkedIn()" title="LinkedIn"><i class="fab fa-linkedin-in"></i></button>
                <button (click)="copyLink()" [title]="'Copy Link'"><i class="fas" [class.fa-check]="linkCopied" [class.fa-link]="!linkCopied"></i></button>
              </div>
            </div>
          </div>
        </div>

        <!-- Related Products -->
        <div class="related-products-prime animate-on-scroll" *ngIf="relatedProducts.length > 0">
          <div class="section-header-prime-flex">
            <h2 class="title-prime">{{ 'PRODUCT_DETAILS.RELATED_PRODUCTS' | translate }}</h2>
            <a href="/products" class="view-all-prime">{{ 'PRODUCT_DETAILS.VIEW_ALL' | translate }} <i class="fas fa-arrow-right"></i></a>
          </div>
          <div class="related-grid-prime">
            <div *ngFor="let product of relatedProducts" class="product-card-prime">
              <div class="card-inner">
                <div class="product-image-box">
                  <img [src]="product.imageUrl || 'assets/images/placeholder-product.jpg'" [alt]="currentLang === 'ar' ? product.nameAr : product.nameEn" class="product-img-prime">
                  <div class="product-overlay-actions">
                    <a [routerLink]="['/products', product.id, slugify(currentLang === 'ar' ? product.nameAr : product.nameEn)]" class="action-btn-prime">
                      <i class="fas fa-eye"></i>
                    </a>
                  </div>
                </div>
                <div class="product-info-prime">
                  <h3 class="product-title-prime small">
                    <a [routerLink]="['/products', product.id, slugify(currentLang === 'ar' ? product.nameAr : product.nameEn)]">
                      {{ currentLang === 'ar' ? product.nameAr : product.nameEn }}
                    </a>
                  </h3>
                  <div class="product-meta-prime">
                    <div class="price-box-prime">
                      <span class="currency-prime">{{ 'PRODUCT_DETAILS.SR' | translate }}</span>
                      <span class="amount-prime">{{ product.price }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    @use 'abstracts' as *;
    .product-details-page-prime {
      padding: 120px 0;
      background: var(--bg-color);
      min-height: 100vh;

      .flex-center { display: flex; align-items: center; justify-content: center; }

      .breadcrumb-prime {
        display: flex; align-items: center; gap: 10px; margin-bottom: 40px; font-weight: 700; font-size: 0.9rem;
        a { color: var(--primary-color); text-decoration: none; transition: 0.3s; &:hover { color: var(--secondary-color); } }
        .separator-prime { color: var(--text-light); opacity: 0.4; font-size: 0.8rem; }
        .current-prime { color: var(--secondary-color); }
      }

      .details-grid-prime {
        display: grid;
        grid-template-columns: 1fr 1.2fr;
        gap: 60px;
        align-items: start;
        @include tablet { grid-template-columns: 1fr; gap: 40px; }
        @include mobile { gap: 30px; }
      }

      /* Gallery */
      .main-image-wrapper-prime {
        position: relative;
        margin-bottom: 20px;
      }
      .main-image-prime {
        border-radius: 24px;
        overflow: hidden;
        aspect-ratio: 1;
        background: #fff;
        border: 1px solid rgba(0,0,0,0.05);
        box-shadow: 0 10px 40px rgba(0,0,0,0.03);
        position: relative;
        img { width: 100%; height: 100%; object-fit: cover; }
      }
      .image-overlay-prime {
        position: absolute; top: 20px; right: 20px;
        .featured-label-prime {
          background: var(--primary-color); color: white; padding: 6px 16px; border-radius: 50px;
          font-weight: 800; font-size: 0.75rem; box-shadow: 0 4px 15px rgba(16, 185, 129, 0.3);
        }
      }

      .thumbnail-list-prime {
        display: flex; gap: 12px; margin-bottom: 40px; justify-content: center;
        .thumbnail-prime {
          width: 80px; height: 80px; border-radius: 12px; overflow: hidden; cursor: pointer;
          border: 2px solid transparent; transition: all 0.3s;
          &.active { border-color: var(--primary-color); transform: translateY(-3px); box-shadow: var(--shadow-sm); }
          img { width: 100%; height: 100%; object-fit: cover; }
          &:hover:not(.active) { border-color: rgba(16, 185, 129, 0.3); }
        }
      }

      .quick-features-prime {
        display: grid; grid-template-columns: 1fr 1fr; gap: 15px;
        @include mobile { gap: 10px; }
        @include extra-small-mobile { grid-template-columns: 1fr; }
        .q-feature-prime {
          background: white; padding: 20px; border-radius: 20px; display: flex; align-items: center; gap: 12px;
          border: 1px solid rgba(0,0,0,0.03);
          @include mobile { padding: 15px; border-radius: 16px; }
          .q-icon-prime { font-size: 1.5rem; color: var(--primary-color); }
          .q-text-prime {
            strong { display: block; font-size: 0.85rem; font-weight: 800; color: var(--secondary-color); margin-bottom: 2px; }
            span { font-size: 0.75rem; color: var(--text-light); }
          }
        }
      }

      /* Info Info */
      .info-header-prime {
        display: flex; align-items: center; gap: 15px; margin-bottom: 25px;
        .category-pill-prime {
          background: var(--primary-color); color: white; padding: 6px 16px; border-radius: 50px;
          font-weight: 700; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 1px;
        }
        .stock-status-prime {
          display: flex; align-items: center; gap: 8px; font-size: 0.85rem; font-weight: 700; color: var(--text-light);
          .dot-prime { width: 10px; height: 10px; border-radius: 50%; background: #e2e8f0; }
          &.in-stock .dot-prime { background: var(--primary-color); box-shadow: 0 0 10px rgba(16, 185, 129, 0.4); }
        }
      }

      .product-title-prime {
        font-size: clamp(2rem, 5vw, 3rem); font-weight: 800; color: var(--secondary-color); margin-bottom: 30px;
        line-height: 1.1;
      }

      .price-action-prime {
        background: white; border-radius: 24px; padding: 30px; margin-bottom: 40px;
        display: flex; align-items: center; justify-content: space-between; gap: 20px;
        box-shadow: 0 10px 40px rgba(0,0,0,0.03); border: 1px solid rgba(0,0,0,0.05);

        .price-box-prime {
           .price-label-prime { display: block; font-size: 0.8rem; font-weight: 800; color: var(--text-light); text-transform: uppercase; margin-bottom: 6px; }
           .price-value-prime {
             display: flex; align-items: baseline; gap: 6px;
             @include mobile { justify-content: center; }
             .amount-prime { font-size: 2.5rem; font-weight: 900; color: var(--secondary-color); }
             .currency-prime { font-size: 1.1rem; font-weight: 700; color: var(--primary-color); }
           }
        }

        .cart-controls-prime { display: flex; align-items: center; gap: 15px; }
        .quantity-selector-prime {
          display: flex; align-items: center; background: var(--bg-color); border-radius: 12px; padding: 4px;
          button {
            width: 36px; height: 36px; border: none; background: white; border-radius: 10px;
            font-size: 1.1rem; font-weight: 700; color: var(--secondary-color); cursor: pointer;
            transition: 0.3s; &:disabled { opacity: 0.5; } &:hover:not(:disabled) { background: var(--primary-color); color: white; }
          }
          input { width: 50px; text-align: center; border: none; background: transparent; font-weight: 800; font-size: 1.1rem; color: var(--secondary-color); }
        }
        .out-of-stock-prime { padding: 12px 20px; background: #fff1f2; color: #e11d48; border-radius: 12px; font-weight: 700; font-size: 0.9rem; }
      }

      .product-sections-prime { display: flex; flex-direction: column; gap: 25px; margin-bottom: 40px; }

      .info-section-prime {
        background: white; border-radius: 20px; padding: 30px; border: 1px solid rgba(0,0,0,0.03);
        box-shadow: 0 10px 40px rgba(0,0,0,0.03);
        
        .section-header-prime {
          display: flex; align-items: center; gap: 12px; margin-bottom: 18px;
          i { font-size: 1.2rem; color: var(--primary-color); opacity: 0.7; }
          h3 { margin: 0; font-size: 1.1rem; font-weight: 800; color: var(--secondary-color); text-transform: uppercase; letter-spacing: 0.5px; }
        }

        .desc-text-prime { color: var(--text-light); line-height: 1.7; font-size: 1.05rem; margin: 0; }
        .usage-box-prime { background: var(--bg-color); padding: 25px; border-radius: 16px; p { margin: 0; color: var(--secondary-color); font-weight: 700; font-size: 1rem; line-height: 1.6; } }
      }

      .spec-list-prime {
        display: flex; flex-direction: column; gap: 12px;
        .spec-item-prime {
          display: flex; justify-content: space-between; padding: 12px 18px; background: var(--bg-color); border-radius: 12px;
          @include extra-small-mobile { flex-direction: column; gap: 5px; text-align: center; }
          .spec-name-prime { font-size: 0.85rem; font-weight: 800; color: var(--text-light); }
          .spec-value-prime { font-size: 0.95rem; font-weight: 700; color: var(--secondary-color); text-align: end; @include extra-small-mobile { text-align: center; } }
        }
      }

      .cta-actions-prime {
        display: flex; flex-direction: column; gap: 15px; margin-bottom: 30px;
        .btn { border-radius: 16px; font-weight: 800; font-size: 1.05rem; }
      }

      .share-box-prime {
        display: flex; align-items: center; justify-content: space-between; padding: 20px; background: white; border-radius: 16px; border: 1px solid rgba(0,0,0,0.03);
        .share-label-prime { font-size: 0.85rem; font-weight: 800; color: var(--text-light); }
        .share-btns-prime {
          display: flex; gap: 10px;
          button {
            width: 36px; height: 36px; border-radius: 10px; border: none; background: var(--bg-color); color: var(--secondary-color); cursor: pointer; transition: 0.3s;
            &:hover { background: var(--primary-color); color: white; transform: translateY(-3px); }
          }
        }
      }

      /* Ratings & Reviews */
      .rating-summary-prime {
        display: flex; align-items: center; gap: 12px; margin-bottom: 15px;
        .stars-prime {
          display: flex; gap: 4px; color: #cbd5e1; font-size: 0.9rem;
          .active { color: #f59e0b; }
        }
        .rating-text-prime {
          font-size: 0.85rem; color: var(--text-light);
          strong { color: var(--secondary-color); font-size: 1rem; }
        }
      }

      .reviews-section-prime {
        .reviews-list-prime {
          display: flex; flex-direction: column; gap: 20px; margin-bottom: 40px;
        }
        .review-item-prime {
          padding-bottom: 20px; border-bottom: 1px solid rgba(0,0,0,0.05);
          &:last-child { border-bottom: none; }
          
          .review-user-info {
            display: flex; align-items: center; gap: 12px; margin-bottom: 12px;
            .user-avatar-prime {
              width: 40px; height: 40px; border-radius: 50%; background: var(--primary-color); color: white;
              display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 1.1rem;
            }
            .user-details-prime {
              display: flex; flex-direction: column;
              .user-name-prime { font-weight: 800; color: var(--secondary-color); font-size: 0.95rem; }
              .review-date-prime { font-size: 0.75rem; color: var(--text-light); }
            }
            .review-stars-prime {
              margin-inline-start: auto; color: #cbd5e1; font-size: 0.8rem;
              .active { color: #f59e0b; }
            }
          }
          .review-content-prime { color: var(--text-light); font-size: 0.95rem; line-height: 1.5; margin: 0; }
        }

        .no-reviews-prime {
          text-align: center; padding: 40px 20px; color: var(--text-light);
          i { font-size: 2.5rem; opacity: 0.3; margin-bottom: 15px; }
          p { font-size: 0.95rem; font-weight: 700; }
        }

        .add-review-form-prime {
          margin-top: 40px; padding-top: 40px; border-top: 2px dashed rgba(0,0,0,0.05);
          h4 { font-size: 1.2rem; font-weight: 800; color: var(--secondary-color); margin-bottom: 25px; }

          .rating-select-prime {
            display: flex; align-items: center; gap: 15px; margin-bottom: 25px;
            .rating-label { font-weight: 800; font-size: 0.9rem; color: var(--secondary-color); }
            .stars-input {
              display: flex; gap: 8px; font-size: 1.5rem; color: #cbd5e1;
              i { cursor: pointer; transition: 0.2s; &:hover { transform: scale(1.2); } &.fas { color: #f59e0b; } }
            }
          }

          .form-grid-prime {
            display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px;
            @include mobile { grid-template-columns: 1fr; }
          }
          
          .form-group-prime {
            display: flex; flex-direction: column; gap: 8px; margin-bottom: 20px;
            label { font-size: 0.85rem; font-weight: 800; color: var(--text-light); }
            input, textarea {
              padding: 12px 18px; border-radius: 12px; border: 1px solid #e2e8f0; background: var(--bg-color);
              font-family: inherit; font-size: 0.95rem; color: var(--secondary-color); transition: 0.3s;
              &:focus { border-color: var(--primary-color); outline: none; background: white; box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.1); }
            }
          }

          .form-footer-prime {
            display: flex; align-items: center; gap: 20px; margin-top: 10px;
            .btn { padding: 12px 30px; border-radius: 12px; font-weight: 800; }
            .success-msg-prime {
              color: var(--primary-color); font-weight: 800; font-size: 0.9rem; display: flex; align-items: center; gap: 8px;
              animation: slideInUp 0.3s ease;
            }
          }
        }
      }

      @keyframes slideInUp {
        from { opacity: 0; transform: translateY(10px); }
        to { opacity: 1; transform: translateY(0); }
      }
    }

    .related-products-prime {
      margin-top: 100px; padding-top: 80px; border-top: 1px solid rgba(0,0,0,0.05);
      @include mobile { margin-top: 60px; padding-top: 40px; }
      .section-header-prime-flex { 
        display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 40px;
        @include mobile { flex-direction: column; align-items: center; gap: 15px; text-align: center; }
      }
      .title-prime { margin: 0; }
      .view-all-prime { color: var(--primary-color); font-weight: 800; text-decoration: none; font-size: 0.95rem; transition: 0.3s; &:hover { color: var(--secondary-color); transform: translateX(5px); } }
      
      .related-grid-prime { 
        display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 30px;
        @include mobile { grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 15px; }
        @include extra-small-mobile { grid-template-columns: 1fr; }
      }
      
      .product-card-prime {
          .product-title-prime.small { font-size: 1rem; }
      }
    }

    @include tablet {
      .product-details-page-prime {
        padding-top: 100px;
        .details-grid-prime { grid-template-columns: 1fr; gap: 40px; }
        .product-title-prime { font-size: 3rem; text-align: center; }
        .price-action-prime { flex-direction: column; text-align: center; }
      }
    }
    @include mobile {
      .product-details-page-prime {
        padding-top: 90px;
        .breadcrumb-prime { margin-bottom: 25px; justify-content: center; }
        .details-grid-prime { grid-template-columns: 1fr; gap: 30px; }
        .product-title-prime { font-size: 2.2rem; margin-bottom: 20px; }
        .price-action-prime { padding: 25px 20px; }
        .price-value-prime .amount-prime { font-size: 2.2rem; }
        .cart-controls-prime { flex-direction: column; width: 100%; button { width: 100%; } }
        .thumbnail-list-prime { margin-bottom: 25px; }
        .quick-features-prime { margin-bottom: 10px; }
      }
    }
    @include extra-small-mobile {
      .product-details-page-prime {
        .product-title-prime { font-size: 1.8rem; }
        .price-value-prime .amount-prime { font-size: 1.8rem; }
        .info-section-prime { padding: 20px; border-radius: 16px; }
      }
    }
  `]
})
export class ProductDetailsComponent implements OnInit {
  product: Product | null = null;
  activeImage: string | null = null;
  allImages: string[] = [];
  relatedProducts: ProductSummary[] = [];
  linkCopied: boolean = false;
  quantity: number = 1;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
    private seoService: SeoService,
    private translate: TranslateService,
    private cartService: CartService,
    private reviewService: ReviewService,
    private authService: AuthService
  ) { }

  reviewForm = {
    rating: 0,
    content: '',
    customerName: '',
    email: ''
  };
  isSubmitting = false;
  reviewSuccess = false;

  get currentLang(): string {
    return this.translate.currentLang || 'ar';
  }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const id = params['id'];
      const urlSlug = params['slug'];
      if (id) {
        this.loadProduct(+id, urlSlug);
      }
    });
  }

  loadProduct(id: number, urlSlug?: string) {
    this.productService.getById(id).subscribe(product => {
      this.product = product;

      const name = this.currentLang === 'ar' ? product.nameAr : product.nameEn;
      const description = this.currentLang === 'ar' ? product.descriptionAr : product.descriptionEn;
      const currentSlug = this.slugify(name);

      // Validate slug and redirect if necessary
      if (urlSlug !== currentSlug) {
        this.router.navigate(['/products']);
        return;
      }

      // Update SEO tags
      this.seoService.updateTags({
        title: name,
        description: description.substring(0, 160),
        image: product.imageUrl,
        type: 'product',
        keywords: `${name}, ${this.currentLang === 'ar' ? product.categoryNameAr : product.categoryNameEn}, أسمدة, مبيدات, زراعة, pyramids agriculture`
      });

      this.allImages = [];
      if (product.imageUrl) this.allImages.push(product.imageUrl);
      if (product.productImages) {
        product.productImages.forEach(img => this.allImages.push(img.imageUrl));
      }
      this.activeImage = this.allImages[0];
      this.loadRelatedProducts(product.categoryId, product.id);
      this.initReviewForm();
      window.scrollTo(0, 0);
    });
  }

  initReviewForm() {
    const user = this.authService.currentUserValue;
    if (user) {
      this.reviewForm.customerName = user.username;
      this.reviewForm.email = user.email;
    }
  }

  setFormRating(rating: number) {
    this.reviewForm.rating = rating;
  }

  submitReview() {
    if (!this.product) return;

    this.isSubmitting = true;
    const dto: CreateReviewDto = {
      ...this.reviewForm,
      productId: this.product.id
    };

    this.reviewService.submitReview(dto).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.reviewSuccess = true;
        this.reviewForm.rating = 0;
        this.reviewForm.content = '';
        setTimeout(() => this.reviewSuccess = false, 5000);
      },
      error: () => {
        this.isSubmitting = false;
      }
    });
  }

  loadRelatedProducts(categoryId: number, currentProductId: number) {
    this.productService.getAll().subscribe(result => {
      this.relatedProducts = result.items
        .filter(p => p.categoryId === categoryId && p.id !== currentProductId && (this.currentLang === 'ar' ? p.nameAr : p.nameEn))
        .slice(0, 4);
    });
  }

  setActiveImage(url: string) {
    this.activeImage = url;
  }

  getSpecIcon(name: string): string {
    const n = name.toLowerCase();
    if (n.includes('weight') || n.includes('حجم') || n.includes('وزن')) return 'fas fa-weight-hanging';
    if (n.includes('color') || n.includes('لون')) return 'fas fa-palette';
    if (n.includes('origin') || n.includes('بلد') || n.includes('مصدر')) return 'fas fa-globe-africa';
    if (n.includes('chemical') || n.includes('تركيب') || n.includes('مادة')) return 'fas fa-flask';
    if (n.includes('plant') || n.includes('نبات') || n.includes('محصول')) return 'fas fa-leaf';
    if (n.includes('dose') || n.includes('جرعة') || n.includes('معدل')) return 'fas fa-vial';
    if (n.includes('time') || n.includes('وقت') || n.includes('فترة')) return 'fas fa-clock';
    if (n.includes('storage') || n.includes('تخزين')) return 'fas fa-warehouse';
    if (n.includes('usage') || n.includes('استخدام')) return 'fas fa-hand-holding-seedling';

    return 'fas fa-info-circle'; // Default icon
  }

  shareOnFacebook(): void {
    const url = encodeURIComponent(window.location.href);
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank', 'width=600,height=400');
  }

  shareOnTwitter(): void {
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent((this.currentLang === 'ar' ? this.product?.nameAr : this.product?.nameEn) || '');
    window.open(`https://twitter.com/intent/tweet?url=${url}&text=${text}`, '_blank', 'width=600,height=400');
  }

  shareOnLinkedIn(): void {
    const url = encodeURIComponent(window.location.href);
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`, '_blank', 'width=600,height=400');
  }

  copyLink(): void {
    navigator.clipboard.writeText(window.location.href).then(() => {
      this.linkCopied = true;
      setTimeout(() => {
        this.linkCopied = false;
      }, 2000);
    });
  }

  slugify(text: string): string {
    return this.seoService.slugify(text);
  }

  increaseQty() {
    if (this.product && this.quantity < this.product.stockQuantity) {
      this.quantity++;
    }
  }

  decreaseQty() {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }

  addToCart() {
    if (this.product) {
      this.cartService.addToCart(this.product, this.quantity);
    }
  }
}

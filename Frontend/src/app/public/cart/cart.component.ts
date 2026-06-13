import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { CartService } from '../../core/services/cart.service';
import { CartItem, Favorite, Product } from '../../models';
import { Observable, of } from 'rxjs';
import { FavoritesService } from '../../core/services/favorites.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslateModule],
  template: `
    <div class="cart-page-v3" style="margin-top: 100px;">
      <div class="container">
        <header class="cart-header-v3 animate-on-scroll">
          <h1 class="title-v3">{{ 'CART.TITLE' | translate }}</h1>
          <p class="desc-v3" *ngIf="itemsCount > 0">{{ itemsCount }} {{ 'CART.ITEMS' | translate }}</p>
          <div class="header-line"></div>
        </header>

        <div *ngIf="(cartItems$ | async) as items; else loading">
          <div *ngIf="items.length > 0; else emptyCart" class="cart-grid-v3">
            <div class="cart-items-list-v3">
              <div *ngFor="let item of items; let i = index" class="cart-item-v3 animate-on-scroll" [style.animation-delay]="i * 0.1 + 's'">
                <div class="item-card-inner">
                  <div class="item-img-v3">
                    <img [src]="item.imageUrl || 'assets/images/placeholder-product.jpg'" [alt]="currentLang === 'ar' ? item.productNameAr : item.productNameEn" class="img-cover">
                  </div>
                  <div class="item-content-v3">
                    <div class="item-top-v3">
                      <div class="item-main-info">
                        <h3 class="item-name-v3">{{ currentLang === 'ar' ? item.productNameAr : item.productNameEn }}</h3>
                        <span class="item-unit-price-v3">{{ item.price }} {{ 'PRODUCT_DETAILS.SR' | translate }}</span>
                      </div>
                      <button class="remove-btn-v3" (click)="removeItem(item.id)" [title]="'COMMON.REMOVE' | translate">
                        <i class="far fa-trash-alt"></i>
                      </button>
                    </div>
                    
                    <div class="item-bottom-v3">
                      <div class="qty-stepper-v3">
                        <button (click)="updateQuantity(item.id, item.quantity - 1)" [disabled]="item.quantity <= 1">
                          <i class="fas fa-minus"></i>
                        </button>
                        <span class="qty-display-v3">{{ item.quantity }}</span>
                        <button (click)="updateQuantity(item.id, item.quantity + 1)">
                          <i class="fas fa-plus"></i>
                        </button>
                      </div>
                      <div class="item-total-v3">
                        <span class="total-label-v3">{{ 'CART.SUBTOTAL' | translate }}</span>
                        <span class="total-value-v3">{{ item.price * item.quantity }} {{ 'PRODUCT_DETAILS.SR' | translate }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <aside class="cart-summary-v3 animate-on-scroll">
              <div class="summary-card-v3 card-premium">
                <h3 class="summary-title-v3">{{ 'CART.TOTAL' | translate }}</h3>
                
                <div class="summary-details-v3">
                  <div class="summary-row-v3">
                    <span>{{ 'CART.SUBTOTAL' | translate }}</span>
                    <span class="price-v3">{{ totalAmount }} {{ 'PRODUCT_DETAILS.SR' | translate }}</span>
                  </div>
                  <div class="summary-row-v3">
                    <span>{{ 'CART.SHIPPING' | translate }}</span>
                    <span class="free-v3">{{ 'CART.FREE' | translate }}</span>
                  </div>
                  <div class="total-row-v3">
                    <span>{{ 'CART.TOTAL' | translate }}</span>
                    <span class="total-price-v3">{{ totalAmount }} {{ 'PRODUCT_DETAILS.SR' | translate }}</span>
                  </div>
                </div>

                <div class="summary-actions-v3">
                  <button class="btn-checkout-v3 btn-premium" routerLink="/checkout">
                    <span>{{ 'CART.CHECKOUT' | translate }}</span>
                    <i class="fas fa-arrow-right"></i>
                  </button>
                  
                  <a routerLink="/products" class="continue-shopping-v3">
                    <i class="fas fa-chevron-left"></i>
                    {{ 'CART.CONTINUE_SHOPPING' | translate }}
                  </a>
                </div>
              </div>
            </aside>
          </div>
          
          <ng-template #emptyCart>
            <div class="empty-cart-v3 animate-on-scroll">
              <div class="empty-icon-v3">
                <i class="fas fa-shopping-basket"></i>
              </div>
              <h2>{{ 'CART.EMPTY' | translate }}</h2>
              <p>{{ 'CART.EMPTY_DESC' | translate }}</p>
              <button class="btn-premium" routerLink="/products">
                {{ 'CART.CONTINUE_SHOPPING' | translate }}
              </button>
            </div>
          </ng-template>
        </div>

        <!-- Favorites Section -->
        <div class="favorites-section-v3 animate-on-scroll" *ngIf="favorites$ | async as favorites">
          <div *ngIf="favorites.length > 0">
            <h2 class="favorites-title-v3">{{ 'HOME.VIEW_ALL' | translate }} Favorites</h2>
            <div class="favorites-grid-v3">
              <div *ngFor="let fav of favorites" class="favorite-card-v3">
                <div class="fav-img-box">
                  <img [src]="fav.productImageUrl || 'assets/images/placeholder-product.jpg'" [alt]="currentLang === 'ar' ? fav.productNameAr : fav.productNameEn" class="img-cover">
                </div>
                <div class="fav-content-v3">
                  <h4>{{ currentLang === 'ar' ? fav.productNameAr : fav.productNameEn }}</h4>
                  <div class="fav-price">{{ fav.productPrice }} {{ 'PRODUCT_DETAILS.SR' | translate }}</div>
                  <div class="fav-actions">
                    <button class="btn-remove-fav" (click)="removeFromFavorites(fav)" [title]="'COMMON.REMOVE' | translate"><i class="far fa-trash-alt"></i></button>
                    <button class="btn-move-cart" (click)="moveToCart(fav)"><i class="fas fa-shopping-cart"></i> {{ 'CART.ADD_TO_CART' | translate }}</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <ng-template #loading>
          <div class="cart-loading-v3">
             <div class="premium-loader"></div>
          </div>
        </ng-template>
      </div>
    </div>
  `,
  styles: [`
    @use 'abstracts' as *;
    .cart-page-prime {
      padding: 120px 0 80px;
      min-height: 100vh;
      background: #f8fafc;
    }

    .cart-header-v3 { text-align: center; margin-bottom: 60px; }
    .tagline-v3 { display: block; color: var(--primary-color); font-weight: 700; font-size: 0.9rem; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 12px; }
    .title-v3 { font-size: clamp(2.5rem, 6vw, 4rem); font-weight: 800; color: var(--primary-dark); margin-bottom: 20px; line-height: 1.1; }
    .desc-v3 { max-width: 600px; color: var(--text-light); font-size: 1.1rem; line-height: 1.6; margin: 0 auto 25px; text-align: center; }
    .header-line { width: 80px; height: 4px; background: var(--secondary-color); margin: 0 auto; border-radius: 2px; }

    .cart-grid-v3 {
      display: grid;
      grid-template-columns: 1fr 400px;
      gap: 60px;
      align-items: start;
    }

    .cart-items-list-v3 { display: flex; flex-direction: column; gap: 30px; }
    
    .cart-item-v3 {
      .item-card-inner {
        background: #f8fafc; border-radius: 30px; padding: 25px; display: flex; gap: 30px;
        border: 1px solid rgba(0,0,0,0.03); transition: var(--transition);
        &:hover { background: #fff; box-shadow: var(--shadow-premium); border-color: var(--primary-light); }
      }
      
      .item-img-v3 {
        width: 140px; height: 140px; border-radius: 20px; overflow: hidden; flex-shrink: 0;
        box-shadow: var(--shadow-sm); background: #fff;
      }

      .item-content-v3 { flex: 1; display: flex; flex-direction: column; justify-content: space-between; }
      
      .item-top-v3 {
        display: flex; justify-content: space-between; align-items: flex-start;
        .item-name-v3 { font-size: 1.35rem; font-weight: 800; color: var(--primary-dark); margin-bottom: 8px; }
        .item-unit-price-v3 { font-weight: 700; color: var(--primary-color); font-size: 1.1rem; }
        
        .remove-btn-v3 {
          width: 40px; height: 40px; border-radius: 14px; background: #fff5f5; color: #ff6b6b;
          border: none; cursor: pointer; transition: all 0.3s; display: flex; align-items: center; justify-content: center;
          &:hover { background: #ff6b6b; color: #fff; transform: rotate(10deg); }
        }
      }

      .item-bottom-v3 {
        display: flex; justify-content: space-between; align-items: flex-end;
        .qty-stepper-v3 {
          display: flex; align-items: center; background: white; padding: 6px; border-radius: 14px;
          border: 1px solid #e2e8f0;
          button {
            width: 34px; height: 34px; border: none; background: #f8fafc; border-radius: 10px;
            color: var(--primary-dark); cursor: pointer; transition: 0.3s;
            &:hover:not(:disabled) { background: var(--primary-color); color: white; }
            &:disabled { opacity: 0.4; }
          }
          .qty-display-v3 { min-width: 45px; text-align: center; font-weight: 800; font-size: 1.1rem; color: var(--primary-dark); }
        }
        
        .item-total-v3 {
          text-align: right;
          .total-label-v3 { display: block; font-size: 0.8rem; font-weight: 800; color: var(--text-light); text-transform: uppercase; margin-bottom: 4px; }
          .total-value-v3 { font-size: 1.4rem; font-weight: 900; color: var(--primary-dark); }
        }
      }
    }

    /* Summary Card V3 */
    .summary-card-v3 {
      padding: 40px; border-radius: 40px; position: sticky; top: 120px;
      .summary-title-v3 { font-size: 1.8rem; font-weight: 900; color: var(--primary-dark); margin-bottom: 35px; border-bottom: 2px solid #f1f5f9; padding-bottom: 20px; }
      
      .summary-details-v3 {
        display: flex; flex-direction: column; gap: 20px; margin-bottom: 40px;
        .summary-row-v3 {
          display: flex; justify-content: space-between; font-weight: 700; color: var(--text-light); font-size: 1.05rem;
          .price-v3 { color: var(--primary-dark); }
          .free-v3 { color: #10b981; }
        }
        .total-row-v3 {
          margin-top: 15px; padding-top: 30px; border-top: 1px solid #f1f5f9;
          display: flex; justify-content: space-between; align-items: center;
          span { font-size: 1.1rem; font-weight: 800; color: var(--text-light); text-transform: uppercase; }
          .total-price-v3 { font-size: 2.2rem; font-weight: 900; color: var(--primary-color); }
        }
      }

      .btn-checkout-v3 {
        width: 100%; border-radius: 20px; padding: 20px; font-weight: 800; font-size: 1.15rem;
        display: flex; align-items: center; justify-content: center; gap: 12px; margin-bottom: 20px;
        box-shadow: 0 10px 30px rgba(5, 150, 105, 0.2);
        i { font-size: 0.9rem; transition: transform 0.3s; }
        &:hover i { transform: translateX(5px); }
      }

      .continue-shopping-v3 {
        display: flex; align-items: center; justify-content: center; gap: 10px;
        color: var(--text-light); font-weight: 700; text-decoration: none; transition: 0.3s;
        &:hover { color: var(--primary-color); }
        i { font-size: 0.8rem; }
      }
    }

    /* Empty Cart V3 */
    .empty-cart-v3 {
      text-align: center; padding: 100px 40px; max-width: 600px; margin: 0 auto;
      .empty-icon-v3 {
        width: 120px; height: 120px; background: var(--bg-color); border-radius: 40px;
        display: flex; align-items: center; justify-content: center; margin: 0 auto 35px;
        i { font-size: 4rem; color: var(--primary-color); }
      }
      h2 { font-size: 2.5rem; font-weight: 900; color: var(--primary-dark); margin-bottom: 20px; }
      p { font-size: 1.2rem; color: var(--text-light); line-height: 1.7; margin-bottom: 40px; }
    }

    .cart-loading-v3 { display: flex; justify-content: center; padding: 100px 0; }
    .premium-loader { width: 60px; height: 60px; border: 4px solid #f1f5f9; border-top-color: var(--primary-color); border-radius: 50%; animation: spin 1.2s cubic-bezier(0.5, 0, 0.5, 1) infinite; }

    /* Favorites Section V3 */
    .favorites-section-v3 {
      margin-top: 80px;
      margin-bottom: 80px;
      padding-top: 60px;
      border-top: 1px solid rgba(0,0,0,0.05);
    }
    .favorites-title-v3 {
      font-size: 2rem; font-weight: 900; color: var(--primary-dark); margin-bottom: 30px;
    }
    .favorites-grid-v3 {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 30px;
      @include mobile { grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 15px; }
      @include extra-small-mobile { grid-template-columns: 1fr; }
    }
    .favorite-card-v3 {
      background: white; border-radius: 20px; overflow: hidden; box-shadow: var(--shadow-sm);
      transition: var(--transition); border: 1px solid rgba(0,0,0,0.03);
      &:hover { transform: translateY(-5px); box-shadow: var(--shadow-md); border-color: rgba(16, 185, 129, 0.2); }
      
      .fav-img-box {
        height: 180px; background: #fdfdfd; overflow: hidden;
        @include mobile { height: 140px; }
        img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.8s; }
      }
      &:hover .fav-img-box img { transform: scale(1.05); }

      .fav-content-v3 {
        padding: 20px;
        @include mobile { padding: 15px; }
        h4 { font-size: 1.1rem; font-weight: 800; color: var(--primary-dark); margin-bottom: 10px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .fav-price { font-weight: 800; color: var(--primary-color); font-size: 1.2rem; margin-bottom: 20px; @include mobile { margin-bottom: 15px; font-size: 1rem; } }
        
        .fav-actions {
          display: flex; gap: 10px;
          @include mobile { flex-direction: column; }
          .btn-remove-fav {
            width: 40px; height: 40px; border-radius: 12px; border: 1px solid #fee2e2; background: #fff5f5; color: #ef4444; flex-shrink: 0;
            display: flex; align-items: center; justify-content: center; cursor: pointer; transition: 0.3s;
            @include mobile { width: 100%; height: 35px; }
            &:hover { background: #ef4444; color: white; }
          }
          .btn-move-cart {
            flex: 1; border: none; background: #f1f5f9; color: var(--primary-dark); border-radius: 12px; font-weight: 700; font-size: 0.9rem;
            cursor: pointer; transition: 0.3s; display: flex; align-items: center; justify-content: center; gap: 8px;
            @include mobile { height: 35px; }
            i { color: var(--primary-color); }
            &:hover { background: var(--primary-color); color: white; i { color: white; } }
          }
        }
      }
    }

    @keyframes spin { to { transform: rotate(360deg); } }

    @media (max-width: #{$breakpoint-xl}) {
      .cart-grid-v3 { grid-template-columns: 1fr; gap: 50px; }
      .cart-summary-v3 { position: static; }
    }
    @include mobile {
      .cart-item-v3 .item-card-inner { flex-direction: column; gap: 20px; }
      .cart-item-v3 .item-img-v3 { width: 100%; height: 180px; }
      .summary-card-v3 { padding: 30px; }
      .summary-card-v3 .total-row-v3 .total-price-v3 { font-size: 1.8rem; }
    }

    :host-context([dir="rtl"]) {
      .item-total-v3 { text-align: left; }
      .btn-checkout-v3 i { transform: scaleX(-1); }
      &:hover .btn-checkout-v3 i { transform: scaleX(-1) translateX(5px); }
      .continue-shopping-v3 i { transform: scaleX(-1); }
      .qty-stepper-v3 button i { transform: none; }
    }
  `]
})
export class CartComponent implements OnInit {
  cartItems$: Observable<CartItem[]>;
  favorites$: Observable<Favorite[]> = of([]);

  constructor(
    private cartService: CartService,
    private translate: TranslateService,
    private authService: AuthService,
    private favoritesService: FavoritesService
  ) {
    this.cartItems$ = this.cartService.cartItems$;
  }

  ngOnInit(): void {
    const user = this.authService.currentUserValue;
    if (user) {
      this.favorites$ = this.favoritesService.getFavorites(user.id);
    }
  }

  get currentLang(): string {
    return this.translate.currentLang || 'ar';
  }

  get itemsCount(): number {
    return this.cartService.itemsCount;
  }

  get totalAmount(): number {
    return this.cartService.totalAmount;
  }

  updateQuantity(id: number, qty: number) {
    this.cartService.updateQuantity(id, qty);
  }

  removeItem(id: number) {
    this.cartService.removeFromCart(id);
  }

  removeFromFavorites(fav: Favorite) {
    const user = this.authService.currentUserValue;
    if (user) {
      this.favoritesService.toggleFavorite(user.id, fav.productId).subscribe(() => {
        // Refresh favorites list
        this.favorites$ = this.favoritesService.getFavorites(user.id);
      });
    }
  }

  moveToCart(fav: Favorite) {
    // 1. Remove from Favorites
    const user = this.authService.currentUserValue;
    if (user) {
      this.favoritesService.toggleFavorite(user.id, fav.productId).subscribe(() => {
        this.favorites$ = this.favoritesService.getFavorites(user.id);
      });
    }

    // 2. Add to Cart
    // Map favorite to Product interface minimally required by AddToCart
    const prod: Product = {
      id: fav.productId,
      nameAr: fav.productNameAr,
      nameEn: fav.productNameEn,
      price: fav.productPrice,
      imageUrl: fav.productImageUrl,
      descriptionAr: '', descriptionEn: '', usageInstructionsAr: '', usageInstructionsEn: '',
      categoryId: 0, categoryName: '', isActive: true, isFeatured: false, stockQuantity: 999,
      createdAt: fav.createdAt, productImages: [], productSpecifications: [],
      averageRating: 0, reviewCount: 0, reviews: []
    };

    this.cartService.addToCart(prod, 1);
  }
}

import { Component, OnInit, AfterViewInit, ElementRef, Renderer2, ViewChild, HostListener, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ProductService } from '../../core/services/product.service';
import { CategoryService } from '../../services/category.service';
import { ArticleService } from '../../services/article.service';
import { GalleryService } from '../../core/services/gallery.service';
import { SeoService } from '../../core/services/seo.service';
import { PartnerService } from '../../core/services/partner.service';
import { Product, ProductSummary, Article, ArticleSummary, Gallery, Partner, CategoryType, Advertisement } from '../../models';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { CartService } from '../../core/services/cart.service';
import { FavoritesService } from '../../core/services/favorites.service';
import { AuthService } from '../../core/services/auth.service';
import { AdvertisementsService } from '../../core/services/advertisements.service';
import { ReviewService } from '../../core/services/review.service';
import { Review } from '../../models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslateModule],
  template: `
  <div class="home-page" style="margin-top: 100px;">
    <!-- Hero Section v4 (Card Grid) -->
    <section class="hero-section-v4">
      <div class="container">
       
        <div class="hero-grid-v4">
          <!-- Main Carousel Group -->
          <div class="hero-main-group">
            <div class="hero-main-carousel-card">
              <div class="hero-slides-container">
                <div *ngFor="let slide of heroSlides; let i = index" 
                     class="hero-slide" 
                     [class.active]="activeSlideIndex === i">
                  <div class="hero-bg-prime">
                    <img [src]="slide.image" [alt]="slide.title | translate" class="img-cover">
                  </div>
                </div>
              </div>
            </div>

            <!-- Carousel Indicators Below Graphic -->
            <div class="hero-indicators-wrapper">
              <div class="hero-indicators v4">
                <button *ngFor="let slide of heroSlides; let i = index" 
                        class="indicator-dot" 
                        [class.active]="activeSlideIndex === i"
                        (click)="goToSlide(i)">
                </button>
              </div>
            </div>
          </div>

          <!-- Sidebar Hero Card -->
          <div class="hero-sidebar-card animate-on-scroll">
            <div class="sidebar-bg">
              <img src="assets/images/hero-2.png" alt="Featured Offer">
            </div>
            <div class="hero-content-prime" style="position: absolute; bottom: 20px; left: 50%; transform: translateX(-50%);">
              <div class="hero-actions-prime animate-reveal-delayed-3">
                <a href="/products" class="btn btn-primary btn-lg">{{ 'HOME.EXPLORE_PRODUCTS' | translate }}</a>
              </div>
            </div>
          </div>
        </div>       
      </div>
    </section>

    <!-- Metric Cards -->
    <section class="metrics-prime">
      <div class="container">
        <div class="metrics-grid-prime">
          <div class="metric-item-prime card">
            <div class="metric-icon-prime"><i class="fas fa-shipping-fast"></i></div>
            <div class="metric-text-prime">
              <h4>{{ 'HOME.FAST_DELIVERY' | translate }}</h4>
              <p>{{ 'HOME.FAST_DELIVERY_DESC' | translate }}</p>
            </div>
          </div>
          <div class="metric-item-prime card">
            <div class="metric-icon-prime"><i class="fas fa-award"></i></div>
            <div class="metric-text-prime">
              <h4>{{ 'HOME.QUALITY_ASSURED' | translate }}</h4>
              <p>{{ 'HOME.QUALITY_ASSURED_DESC' | translate }}</p>
            </div>
          </div>
          <div class="metric-item-prime card">
            <div class="metric-icon-prime"><i class="fas fa-headset"></i></div>
            <div class="metric-text-prime">
              <h4>{{ 'HOME.EXPERT_SUPPORT' | translate }}</h4>
              <p>{{ 'HOME.EXPERT_SUPPORT_DESC' | translate }}</p>
            </div>
          </div>
          <div class="metric-item-prime card">
            <div class="metric-icon-prime"><i class="fas fa-shield-alt"></i></div>
            <div class="metric-text-prime">
              <h4>{{ 'HOME.SECURE_PAYMENT' | translate }}</h4>
              <p>{{ 'HOME.SECURE_PAYMENT_DESC' | translate }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Featured Categories Grid 
    <section class="home-categories-section section-padding">
      <div class="container">
        <div class="section-header-centered animate-on-scroll">
          <h2  class="title-prime" style="margin:15px">{{ 'HOME.FEATURED_CATEGORIES' | translate }}</h2>
          <div class="header-line-prime"></div>
        </div>

        <div class="categories-grid-v4">
          <div *ngFor="let cat of homeCategories" 
               class="category-card-v4 animate-on-scroll"
               [routerLink]="['/products']">
            <div class="cat-image-box">
              <img [src]="cat.image" [alt]="cat.title">
              <div class="cat-overlay-v4"></div>
              <div class="cat-icon-v4"><i [class]="cat.icon"></i></div>
            </div>
            <div class="cat-info-v4">
              <h3>{{ cat.title }}</h3>
              <button class="cat-btn-v4">{{ 'PRODUCTS.EXPLORE_CATEGORY' | translate }} <i class="fas fa-arrow-right"></i></button>
            </div>
          </div>
        </div>
      </div>
    </section>-->

    <!-- Featured Products Section -->
    <section class="featured-prime section-padding">
      <div class="container">
        <div class="section-header-centered animate-on-scroll">
          <h2 class="title-prime">{{ 'HOME.BEST_SELLING_PRODUCTS' | translate }}</h2>
          <div class="header-line-prime"></div>
        </div>
      </div>

      <div class="carousel-container-v4 marquee-mode">
          <div class="products-marquee-wrapper">
            <div class="products-marquee-track">
              <!-- 4 Sets for Seamless Infinite Loop -->
              <div class="marquee-track-inner" *ngFor="let set of [1, 2, 3, 4]; let first = first" [attr.aria-hidden]="!first">
                <div *ngFor="let product of featuredProducts" class="product-card-v4 animate-on-scroll">
                  <div class="card-inner-v4">
                    <div class="product-image-box" [routerLink]="['/products', product.id, slugify(currentLang === 'ar' ? product.nameAr : product.nameEn)]" style="cursor: pointer;">
                      <img [src]="product.imageUrl || 'assets/images/placeholder-product.jpg'" [alt]="currentLang === 'ar' ? product.nameAr : product.nameEn">
                      <div class="product-badge-v4" *ngIf="product.isFeatured">{{ 'PRODUCTS.FEATURED' | translate }}</div>

                      <button class="persistent-fav-btn-v4" 
                              (click)="toggleFavorite(product, $event)" 
                              [title]="'PRODUCTS.FAVORITE' | translate">
                        <i class="fa-heart" [class.fas]="isFavorite(product.id)" [class.far]="!isFavorite(product.id)"></i>
                      </button>

                      <div class="product-overlay-v4">
                        <button class="action-btn-v4" (click)="addToCart(product, $event)" [title]="'CART.ADD_TO_CART' | translate">
                          <i class="fas fa-shopping-cart"></i>
                        </button>
                        <a [routerLink]="['/products', product.id, slugify(currentLang === 'ar' ? product.nameAr : product.nameEn)]" class="action-btn-v4" [title]="'PRODUCTS.DETAILS' | translate">
                          <i class="fas fa-eye"></i>
                        </a>
                      </div>
                    </div>
                    <div class="product-info-v4">
                      <div class="product-rating-v4">
                        <i class="fas fa-star"></i>
                        <i class="fas fa-star"></i>
                        <i class="fas fa-star"></i>
                        <i class="fas fa-star"></i>
                        <i class="fas fa-star"></i>
                        <span>(5.0)</span>
                      </div>
                      <h3 class="product-name-v4">
                        <a [routerLink]="['/products', product.id, slugify(currentLang === 'ar' ? product.nameAr : product.nameEn)]">
                          {{ currentLang === 'ar' ? product.nameAr : product.nameEn }}
                        </a>
                      </h3>
                      <div class="product-footer-v4">
                        <div class="price-box-v4">
                          <span class="currency">{{ 'PRODUCT_DETAILS.SR' | translate }}</span>
                          <span class="amount">{{ product.price }}</span>
                        </div>
                        <button class="add-to-cart-v4" (click)="addToCart(product, $event)">
                          <i class="fas fa-plus"></i> {{ 'CART.ADD_TO_CART' | translate }}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="container">
          <div *ngIf="featuredProducts.length === 0" class="empty-state-prime text-center section-padding">
             <i class="fas fa-seedling mb-30" style="font-size: 3rem; color: var(--primary-color); opacity: 0.5;"></i>
             <p>{{ 'PRODUCTS.NO_RESULTS' | translate }}</p>
          </div>

          <div class="btn-center mt-50">
            <a href="/products" class="btn btn-primary">{{ 'HOME.VIEW_ALL' | translate }}</a>
          </div>
        </div>
    </section>

    <!-- Why Choose Faseela Section -->
    <section class="features-section-v4 section-padding">
      <div class="container">
        <div class="features-layout-v4">
          <div class="features-content-v4 animate-on-scroll">
            <h2 class="title-prime" style="margin:15px">{{ 'HOME.WHY_CHOOSE_FASEELA' | translate }}</h2>            
            <div class="features-list-v4">
              <div class="feature-card-v4">
                <div class="icon-v4"><i class="fas fa-seedling"></i></div>
                <div class="text-v4">
                  <h4>{{ 'HOME.FEATURE_SEEDLINGS' | translate }}</h4>
                  <p>{{ 'HOME.FEATURE_SEEDLINGS_DESC' | translate }}</p>
                </div>
              </div>
              <div class="feature-card-v4">
                <div class="icon-v4"><i class="fas fa-user-tie"></i></div>
                <div class="text-v4">
                  <h4>{{ 'HOME.FEATURE_ADVICE' | translate }}</h4>
                  <p>{{ 'HOME.FEATURE_ADVICE_DESC' | translate }}</p>
                </div>
              </div>
              <div class="feature-card-v4">
                <div class="icon-v4"><i class="fas fa-truck-loading"></i></div>
                <div class="text-v4">
                  <h4>{{ 'HOME.FEATURE_DELIVERY' | translate }}</h4>
                  <p>{{ 'HOME.FEATURE_DELIVERY_DESC' | translate }}</p>
                </div>
              </div>
            </div>
          </div>
          <div class="features-image-v4 animate-on-scroll">
            <div class="image-wrapper-v4">
              <img src="assets/images/hero-2.png" alt="Agricultural Expert">
              <div class="experience-badge-v4">
                <span class="number">15+</span>
                <span class="label">Years of Experience</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Partners -->
    <section class="partners-prime section-padding">
      <div class="container">
        <div class="section-header-centered">
          <h2 class="title-prime">{{ 'HOME.PARTNERS_SUBTITLE' | translate }}</h2>
        </div>
      </div>
      
      <div class="partners-carousel-prime">
        <div class="partners-track-prime">
          <div *ngFor="let partner of partners" class="partner-logo-prime">
            <a [href]="partner.websiteUrl || '#'" target="_blank">
              <img [src]="partner.logoUrl" [alt]="currentLang === 'ar' ? partner.nameAr : partner.nameEn" class="img-contain" loading="lazy">
            </a>
          </div>
          <!-- Loop for seamless scroll -->
          <div *ngFor="let partner of partners" class="partner-logo-prime" aria-hidden="true">
            <a [href]="partner.websiteUrl || '#'" target="_blank">
              <img [src]="partner.logoUrl" [alt]="currentLang === 'ar' ? partner.nameAr : partner.nameEn" class="img-contain" loading="lazy">
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- Testimonials Section -->
    <section class="testimonials-section-v4 section-padding">
      <div class="container">
        <div class="section-header-centered animate-on-scroll">
          <h2 class="title-prime">{{ 'HOME.TESTIMONIALS_TITLE' | translate }}</h2>
          <div class="header-line-prime"></div>
        </div>
      </div>

        <div class="carousel-container-v4 marquee-mode">
          <div class="testimonials-marquee-wrapper animate-on-scroll">
            <div class="testimonials-marquee-track">
              <!-- SEAMLESS REPEATS CACHE -->
              <ng-container *ngFor="let set of [1, 2, 3, 4]">
                <div class="marquee-track-inner">
                  <div *ngFor="let testimonial of displayTestimonials" 
                       class="testimonial-card-v4" 
                       [class.active]="testimonial.rating >= 5">
                    <div class="quote-icon-v4"><i class="fas fa-quote-right"></i></div>
                    <p class="quote-text-v4">"{{ testimonial.content }}"</p>
                    <div class="client-info-v4">
                      <div class="client-avatar-v4">{{ testimonial.customerName.charAt(0) }}</div>
                      <div class="client-name-v4">
                        <h4>{{ testimonial.customerName }}</h4>
                        <span>{{ testimonial.productName || ('HOME.VERIFIED_CUSTOMER' | translate) }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </ng-container>
            </div>
          </div>
        </div>
    </section>
   
  </div>
  `,
  styles: [`
    @use 'abstracts' as *;
    :host { --p-green: #84cc16; --p-dark: #064e3b; --p-soft: #f0fdf4; --p-white: #ffffff; --p-text: #1e293b; }

    .home-page { background: var(--p-white); color: var(--p-text); }    

    /* Premium Section Titles */
    .section-header-centered {
      text-align: center;
      margin-bottom: 50px;
      position: relative;
    }
    .title-prime {
      font-size: clamp(2rem, 5vw, 2.8rem);
      font-weight: 900;
      color: var(--secondary-color);
      margin-bottom: 20px;
      line-height: 1.3;
      background: linear-gradient(135deg, var(--secondary-color) 0%, var(--primary-color) 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      display: inline-block;
      text-align: center;
    }
    .header-line-prime {
      width: 100px;
      height: 4px;
      background: rgba(138, 196, 62, 0.2);
      border-radius: 10px;
      margin: 0 auto;
      position: relative;
      overflow: hidden;
    }
    .header-line-prime::after {
      content: '';
      position: absolute;
      top: 0; left: 0;
      width: 40px;
      height: 100%;
      background: var(--primary-color);
      border-radius: 10px;
      animation: lineFlow 3s infinite ease-in-out;
    }
    :host-context([dir="rtl"]) .header-line-prime::after {
      animation: lineFlowRtl 3s infinite ease-in-out;
    }
    .btn-center {
      margin-right: 40%;
    }
    @media (max-width: 768px) {
      .btn-center {
        margin-right: 20%;
      }
    }
    @keyframes lineFlow {
      0% { left: -40px; }
      50% { left: 100px; }
      100% { left: -40px; }
    }
    @keyframes lineFlowRtl {
      0% { right: -40px; left: auto; }
      50% { right: 100px; left: auto; }
      100% { right: -40px; left: auto; }
    }
    
    /* Hero Section V3 */
    /* Hero Section v4 - Card Grid Aesthetic */
    .hero-section-v4 {
      padding: 40px 0 80px;
      background: #f8fafc;
      
      .hero-top-v4 {
        margin-bottom: 25px;
        .shop-by-cat {
          font-weight: 800; color: var(--secondary-color); text-decoration: none;
          display: inline-flex; align-items: center; gap: 10px; font-size: 1.1rem;
          &:hover { color: var(--primary-color); }
        }
      }

      .hero-grid-v4 {
        display: grid;
        grid-template-columns: 2.2fr 1fr;
        gap: 24px;
        margin-bottom: 24px;
        @media (max-width: 1100px) { grid-template-columns: 1fr; }
        @include mobile { gap: 15px; }
      }

      .hero-main-group {
        display: flex;
        flex-direction: column;
        gap: 20px;
      }

      .hero-main-carousel-card {
        position: relative;
        height: 500px;
        background: white;
        border-radius: 32px;
        overflow: hidden;
        box-shadow: 0 10px 40px rgba(0,0,0,0.05);
        @include tablet { height: 400px; border-radius: 24px; }
        @include mobile { height: 320px; border-radius: 20px; }
        @include extra-small-mobile { height: 280px; }

        .hero-slides-container { position: relative; width: 100%; height: 100%; }
        .hero-slide {
          position: absolute; top: 0; left: 0; width: 100%; height: 100%;
          opacity: 0; visibility: hidden; transition: all 1s cubic-bezier(0.4, 0, 0.2, 1);
          display: flex; align-items: center;
          &.active {
            opacity: 1; visibility: visible;
            .hero-title-prime { animation: fadeInUp 0.8s 0.3s both; }
            .hero-desc-prime { animation: fadeInUp 0.8s 0.5s both; }
            .hero-actions-prime { animation: fadeInUp 0.8s 0.7s both; }
            .hero-badge-prime { animation: fadeInUp 0.8s 0.1s both; }
          }
        }
        .hero-bg-prime {
          position: absolute; top:0; left:0; width:100%; height:100%; z-index:1;
          img { width:100%; height:100%; object-fit:cover; }
          .hero-overlay-prime { 
            position: absolute; top:0; left:0; width:100%; height:100%; 
            background: linear-gradient(75deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.6) 40%, transparent 100%); 
            :host-context([dir="rtl"]) & { background: linear-gradient(285deg, rgba(109, 104, 104, 0.9) 0%, rgba(255,255,255,0.6) 40%, transparent 100%); }
          }
        }
        .hero-container-prime { position: relative; z-index: 10; padding-left: 60px; :host-context([dir="rtl"]) & { padding-left: 0; padding-right: 60px; } }
        .hero-content-prime { max-width: 500px; color: var(--secondary-color); }
        .hero-badge-prime { font-size: 0.8rem; font-weight: 800; background: rgba(16,185,129,0.1); color: var(--primary-color); padding: 6px 16px; border-radius: 50px; display: inline-block; margin-bottom: 20px; }
        .hero-title-prime { font-size: clamp(2rem, 5vw, 3.2rem); font-weight: 900; line-height: 1.5; margin-bottom: 15px;}
        .hero-desc-prime { font-size: 1.1rem; color: #64748b; margin-bottom: 30px; }

        .hero-nav-btns.v4 {
          position: absolute; bottom: 30px; left: 60px; display: flex; gap: 12px; z-index: 20;
          :host-context([dir="rtl"]) & { left: auto; right: 60px; }
          .hero-nav-btn {
            width: 44px; height: 44px; border-radius: 50%; background: white; border: none;
            box-shadow: 0 5px 15px rgba(0,0,0,0.1); cursor: pointer; transition: 0.3s;
            display: flex; align-items: center; justify-content: center; color: var(--secondary-color);
            &:hover { background: var(--primary-color); color: white; }
          }
        }
      }

      .hero-indicators-wrapper {
        display: flex; justify-content: center; align-items: center; width: 100%;
        .hero-indicators.v4 {
          display: flex; gap: 10px; align-items: center;
          .indicator-dot { width: 12px; height: 12px; border-radius: 50%; border: none; background: #cbd5e1; cursor: pointer; transition: 0.3s; &.active { background: var(--primary-color); width: 30px; border-radius: 10px; } }
        }
      }

      .hero-sidebar-card {
        background: white; border-radius: 32px; overflow: hidden; position: relative; height: 500px;
        box-shadow: 0 10px 40px rgba(0,0,0,0.05); transition: 0.3s;
        &:hover { transform: translateY(-5px); box-shadow: 0 15px 50px rgba(0,0,0,0.1); }
        .sidebar-bg { position: absolute; top:0; left:0; width:100%; height:100%; img { width:100%; height:100%; object-fit:cover; } .sidebar-overlay { position: absolute; top:0; left:0; width:100%; height:100%; background: rgba(6, 78, 59, 0.4); } }
        .sidebar-content { position: relative; z-index: 5; height: 100%; padding: 40px; display: flex; flex-direction: column; justify-content: flex-start; color: white;
          .sidebar-tag { font-size: 0.75rem; font-weight: 800; color: rgba(255,255,255,0.7); text-transform: uppercase; letter-spacing: 2px; margin-bottom: 10px; }
          h3 { font-size: 1.8rem; font-weight: 800; line-height: 1.2; margin-bottom: 25px; }
          .btn-white-glass { background: rgba(255,255,255,0.2); backdrop-filter: blur(10px); color: white; border: 1px solid rgba(255,255,255,0.3); border-radius: 50px; padding: 10px 24px; font-weight: 700; font-size: 0.9rem; align-self: flex-start; }
        }
      }

      .hero-bottom-cards-v4 {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 24px;
        @media (max-width: 992px) { grid-template-columns: 1fr; }
        @include mobile { gap: 15px; }

        .bottom-card-v4 {
          height: 180px; position: relative; border-radius: 28px; overflow: hidden; padding: 30px;
          cursor: pointer; transition: 0.4s;
          img { position: absolute; top:0; left:0; width:100%; height:100%; object-fit:cover; z-index: 1; transition: 0.6s; }
          &::after { content:''; position: absolute; top:0; left:0; width:100%; height:100%; background: rgba(0, 0, 0, 0.3); z-index: 2; }
          .b-card-content { position: relative; z-index: 5; height: 100%; display: flex; flex-direction: column; justify-content: space-between;
            h4 { font-size: 1.4rem; font-weight: 900; line-height: 1.2; margin: 0; }
            i { font-size: 1.8rem; color: var(--primary-color); opacity: 0.9; align-self: flex-end; }
          }
          &:hover { 
            img { transform: scale(1.1); }
            &::after { background: rgba(16, 185, 129, 0.6); }
          }
        }
      }
    }

    @keyframes fadeInUp {
      from { opacity: 0; transform: translateY(30px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .metrics-prime {
      padding: 40px 0; background: white; margin-top: -60px; position: relative; z-index: 30;
      .metrics-grid-prime { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 24px; }
      .metric-item-prime {
        display: flex; align-items: center; gap: 20px; padding: 25px; border: none; box-shadow: var(--shadow-premium);
        &:hover .metric-icon-prime { transform: scale(1.1); color: var(--secondary-color); }
      }
      .metric-icon-prime { font-size: 2rem; color: var(--primary-color); transition: var(--transition); }
      .metric-text-prime {
        h4 { font-size: 1rem; color: var(--secondary-color); margin-bottom: 4px; font-weight: 700; }
        p { font-size: 0.85rem; color: var(--text-light); margin: 0; }
      }
    }

    @include mobile {
      .hero-prime { height: auto; padding: 120px 0 80px; text-align: center; 
        .hero-bg-prime .hero-overlay-prime { background: rgba(255, 255, 255, 0.9); }
        .hero-actions-prime { justify-content: center; flex-direction: column; }
      }
      .metrics-prime { margin-top: 0; padding: 40px 0; }
    }

    /* Visual Story */
    .story-section-v3 {
      padding: 100px 0;
      background: #ffffff;
    }
    .story-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 80px;
      align-items: center;
      @media (max-width: 992px) { grid-template-columns: 1fr; gap: 50px; }
    }
    .story-image {
      position: relative;
      border-radius: 40px;
      overflow: hidden;
      box-shadow: 0 30px 60px rgba(0, 0, 0, 0.1);
      img { width: 100%; height: auto; display: block; }
      .image-badge {
        position: absolute;
        bottom: 40px; right: 40px;
        padding: 30px;
        border-radius: 30px;
        text-align: center;
        .count { display: block; font-size: 3rem; font-weight: 900; color: var(--p-green); line-height: 1; }
        .label { font-size: 0.9rem; font-weight: 700; color: var(--p-dark); text-transform: uppercase; }
      }
    }
    .story-content {
      .desc-v2 { font-size: 1.2rem; color: #64748b; margin-bottom: 40px; line-height: 1.8; }
      .story-features {
        display: flex;
        flex-direction: column;
        gap: 30px;
        .feature-item {
          display: flex;
          gap: 20px;
          .feature-icon { width: 50px; height: 50px; background: var(--p-soft); border-radius: 15px; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; flex-shrink: 0; }
          h4 { font-size: 1.15rem; font-weight: 800; color: var(--p-dark); margin-bottom: 5px; }
          p { color: #64748b; margin: 0; font-size: 0.95rem; }
        }
      }
    }
    @include small-mobile {
      .story-image .image-badge { padding: 15px; border-radius: 20px; bottom: 20px; right: 20px; .count { font-size: 2rem; } .label { font-size: 0.7rem; } }
    }
    /* Featured Categories V4 */
    .home-categories-section { background: #fdfdfd; }
      .categories-grid-v4 {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
        gap: 30px;
        @include mobile { grid-template-columns: 1fr; gap: 20px; }
      }
    .category-card-v4 {
      position: relative; height: 350px; border-radius: 24px; overflow: hidden;
      cursor: pointer; box-shadow: var(--shadow-sm); transition: var(--transition);
      
      .cat-image-box {
        position: absolute; top: 0; left: 0; width: 100%; height: 100%;
        img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.8s; }
        .cat-overlay-v4 { 
          position: absolute; top: 0; left: 0; width: 100%; height: 100%; 
          background: linear-gradient(to top, rgba(6, 78, 59, 0.95) 0%, rgba(202, 138, 4, 0.4) 50%, transparent 100%); 
        }
        .cat-icon-v4 {
          position: absolute; top: 30px; right: 30px; width: 50px; height: 50px;
          background: rgba(255,255,255,0.2); backdrop-filter: blur(10px); border-radius: 12px;
          display: flex; align-items: center; justify-content: center; color: white; font-size: 1.25rem;
          z-index: 5; transition: var(--transition); border: 1px solid rgba(255,255,255,0.3);
        }
      }
      
      .cat-info-v4 {
        position: absolute; bottom: 0; left: 0; width: 100%; padding: 40px; z-index: 10;
        h3 { color: white; font-size: 1.5rem; font-weight: 800; margin-bottom: 15px; }
        .cat-btn-v4 {
          background: transparent; color: white; border: 1px solid rgba(255,255,255,0.5);
          padding: 8px 20px; border-radius: 50px; font-size: 0.85rem; font-weight: 700;
          cursor: pointer; transition: var(--transition); display: flex; align-items: center; gap: 8px;
          &:hover { background: var(--primary-color); border-color: var(--primary-color); }
        }
      }
      
      &:hover {
        transform: translateY(-10px); box-shadow: var(--shadow-lg);
        .cat-image-box img { transform: scale(1.1); }
        .cat-image-box .cat-icon-v4 { background: var(--primary-color); border-color: var(--primary-color); transform: rotate(15deg); }
      }
    }

    /* Parallax Stats */
    .parallax-stats {
      padding: 100px 0;
      background-attachment: fixed;
      background-position: center;
      background-size: cover;
      position: relative;
      color: white;
      .parallax-overlay { position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: rgba(6, 78, 59, 0.8); }
      .container { position: relative; z-index: 2; }
    }
    .stats-grid-v3 {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 40px;
      text-align: center;
      @include mobile {
        grid-template-columns: 1fr 1fr;
        gap: 20px;
      }
    }
    .stat-item-v3 {
      .stat-val { display: block; font-size: 4.5rem; font-weight: 900; color: var(--p-green); margin-bottom: 10px; @media (max-width: 576px) { font-size: 2.5rem; } }
      .stat-lab { font-size: 1.1rem; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; opacity: 0.9; @media (max-width: 576px) { font-size: 0.8rem; letter-spacing: 1px; } }
    }

    /* Banana Success Section */
    .banana-success-section {
      background: #fdfdfd;
      overflow: hidden;
      position: relative;
    }
    .banana-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 80px;
      align-items: center;
      @media (max-width: 992px) { grid-template-columns: 1fr; gap: 50px; }
    }
    .banana-image-side {
      position: relative;
      .image-wrapper {
        position: relative;
        border-radius: 40px;
        overflow: hidden;
        box-shadow: 0 40px 80px -20px rgba(0,0,0,0.15);
        height: 600px;
        img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.8s; }
        &:hover img { transform: scale(1.05); }
      }
      .floating-badge {
        position: absolute;
        top: 40px;
        right: -30px;
        background: white;
        padding: 30px;
        border-radius: 30px;
        box-shadow: 0 20px 40px rgba(0,0,0,0.1);
        display: flex;
        flex-direction: column;
        align-items: center;
        z-index: 5;
        .number { font-size: 2.5rem; font-weight: 900; color: var(--p-green); line-height: 1; }
        .text { font-size: 0.85rem; font-weight: 700; color: var(--p-dark); text-transform: uppercase; margin-top: 5px; }
        @include mobile { right: 10px; top: 20px; padding: 20px; .number { font-size: 1.8rem; } }
      }
    }
    .banana-content-side {
      .tagline { display: block; color: var(--p-green); font-weight: 800; font-size: 1rem; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 20px; }
      .section-title-v2 { font-size: clamp(2rem, 5vw, 3.5rem); font-weight: 900; color: var(--p-dark); margin-bottom: 25px; line-height: 1.2; }
      .section-desc { font-size: 1.15rem; color: #64748b; margin-bottom: 40px; line-height: 1.8; }
      .success-features {
        display: flex;
        flex-direction: column;
        gap: 30px;
        margin-bottom: 45px;
        .s-feat-item {
          display: flex;
          gap: 20px;
          .s-icon { 
            width: 60px; height: 60px; background: var(--p-soft); border-radius: 20px; 
            display: flex; align-items: center; justify-content: center; 
            font-size: 1.5rem; color: var(--p-green); flex-shrink: 0;
            transition: all 0.3s;
          }
          .s-info {
            h4 { font-size: 1.2rem; font-weight: 800; color: var(--p-dark); margin-bottom: 8px; }
            p { font-size: 0.95rem; color: #64748b; margin: 0; }
          }
          &:hover .s-icon { background: var(--p-green); color: white; transform: translateY(-5px); }
        }
      }
    }
    /* Best Selling Marquee V4 */
    .carousel-container-v4.marquee-mode { position: relative; padding: 0; }
    .products-marquee-wrapper { width: 100%; overflow: hidden; padding: 20px 0 40px; }
    
    .products-marquee-track {
      display: flex;
      width: max-content;
      animation: product-marquee-scroll 45s linear infinite;
      &:hover { animation-play-state: paused; }
    }
    :host-context([dir="rtl"]) .products-marquee-track {
      animation: product-marquee-scroll-rtl 45s linear infinite;
    }
    
    .marquee-track-inner {
      display: flex;
      width: max-content;
    }

    @keyframes product-marquee-scroll {
      0% { transform: translateX(0); }
      100% { transform: translateX(-25%); } 
    }
    @keyframes product-marquee-scroll-rtl {
      0% { transform: translateX(0); }
      100% { transform: translateX(25%); } 
    }

    .product-card-v4 {
       flex-shrink: 0; width: 280px; margin-right: 30px;
       @include tablet { width: 250px; margin-right: 20px; }
       @include mobile { width: 220px; margin-right: 15px; }
       @include small-mobile { width: 200px; margin-right: 10px; }
       
      .card-inner-v4 { 
        background: white; border-radius: 20px; overflow: hidden; padding: 15px;
        box-shadow: var(--shadow-sm); border: 1px solid rgba(0,0,0,0.05); transition: var(--transition);
        height: 100%;
      }
      &:hover .card-inner-v4 { transform: translateY(-8px); box-shadow: var(--shadow-lg); border-color: var(--primary-color); }
      
      .product-image-box {
        height: 220px; border-radius: 12px; overflow: hidden; position: relative; background: #f8fafc;
        img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.6s; }
        .product-badge-v4 { position: absolute; top: 12px; left: 12px; background: var(--primary-color); color: white; padding: 4px 12px; border-radius: 30px; font-weight: 700; font-size: 0.7rem; z-index: 5; }
        
        .persistent-fav-btn-v4 {
          position: absolute; top: 10px; right: 10px; z-index: 15;
          width: 38px; height: 38px; border-radius: 50%;
          background: rgba(255, 255, 255, 0.9); backdrop-filter: blur(5px);
          color: #ef4444; border: 1px solid rgba(0,0,0,0.05); font-size: 1.1rem; cursor: pointer; transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 4px 10px rgba(0,0,0,0.08);
          &:hover { transform: scale(1.15); background: white; box-shadow: 0 6px 15px rgba(0,0,0,0.12); }
          .fas.fa-heart { color: #ef4444; animation: heartBeat 0.3s; }
          .far.fa-heart { color: #94a3b8; }
        }
        :host-context([dir="rtl"]) & .persistent-fav-btn-v4 { right: 10px; left: auto; }

        .product-overlay-v4 {
          position: absolute; top: 0; left: 0; width: 100%; height: 100%;
          background: linear-gradient(to bottom, rgba(16, 185, 129, 0.2), rgba(250, 204, 21, 0.4)); 
          display: flex; align-items: center; justify-content: center;
          gap: 12px; opacity: 0; transition: all 0.3s; z-index: 10;
        }
      }
      &:hover .product-image-box img { transform: scale(1.05); }
      &:hover .product-overlay-v4 { opacity: 1; }
      
      .action-btn-v4 {
        width: 44px; height: 44px; border-radius: 12px; background: white; color: var(--secondary-color);
        border: none; display: flex; align-items: center; justify-content: center; font-size: 1.1rem;
        cursor: pointer; transition: var(--transition);
        &:hover { background: var(--primary-color); color: white; transform: rotate(15deg); }
      }

      .product-info-v4 {
        padding: 20px 5px 5px;
        .product-rating-v4 { display: flex; align-items: center; gap: 4px; color: #fbbf24; font-size: 0.8rem; margin-bottom: 10px; span { color: var(--text-light); margin-inline-start: 4px; font-weight: 600; } }
        .product-name-v4 { font-size: 1.1rem; font-weight: 700; margin-bottom: 20px; a { color: var(--secondary-color); &:hover { color: var(--primary-color); } } }
        .product-footer-v4 {
          display: flex; justify-content: space-between; align-items: center;
          .price-box-v4 { .currency { font-size: 0.85rem; font-weight: 700; color: var(--text-light); } .amount { font-size: 1.3rem; font-weight: 800; color: var(--secondary-color); } }
          .add-to-cart-v4 {
            padding: 10px 16px; border-radius: 12px; background: var(--bg-color); color: var(--primary-color);
            border: none; font-size: 0.8rem; font-weight: 700; cursor: pointer; transition: var(--transition);
            display: flex; align-items: center; gap: 8px;
            &:hover { background: var(--primary-color); color: white; }
          }
        }
      }
    }
    :host-context([dir="rtl"]) .product-card-v4 {
       margin-right: 0; margin-left: 30px;
       @include tablet { margin-left: 20px; }
       @include mobile { margin-left: 15px; }
       @include small-mobile { margin-left: 10px; }
    }
    /* Why Choose Faseela V4 */
    .features-section-v4 { background: #fff; overflow: hidden; }
    .features-layout-v4 {
      display: grid; grid-template-columns: 1fr 1fr; gap: 80px; align-items: center;
      @include tablet { grid-template-columns: 1fr; gap: 60px; }
      @include mobile { grid-template-columns: 1fr; gap: 60px; }
    }
    .features-content-v4 {
      .desc-prime { font-size: 1.1rem; color: var(--text-light); margin-bottom: 40px; line-height: 1.8; }
    }
    .features-list-v4 {
      display: flex; flex-direction: column; gap: 30px;
    }
    .feature-card-v4 {
      display: flex; gap: 25px; padding: 25px; border-radius: 20px;
      background: #f8fafc; border: 1px solid rgba(0,0,0,0.03); transition: var(--transition);
      &:hover { background: white; box-shadow: var(--shadow-md); border-color: var(--primary-color); transform: translateX(10px); }
      :host-context([dir="rtl"]) &:hover { transform: translateX(-10px); }
      
      .icon-v4 {
        width: 60px; height: 60px; background: var(--secondary-color); color: var(--primary-dark);
        border-radius: 15px; display: flex; align-items: center; justify-content: center;
        font-size: 1.5rem; flex-shrink: 0; box-shadow: 0 10px 20px rgba(250, 204, 21, 0.2);
      }
      .text-v4 {
        h4 { font-size: 1.25rem; font-weight: 800; color: var(--secondary-color); margin-bottom: 8px; }
        p { color: var(--text-light); line-height: 1.6; margin: 0; }
      }
    }
    .features-image-v4 {
      position: relative;
      .image-wrapper-v4 {
        position: relative; border-radius: 40px; overflow: hidden;
        box-shadow: 0 30px 60px rgba(0,0,0,0.1);
        img { width: 100%; height: auto; display: block; }
        .experience-badge-v4 {
          position: absolute; bottom: 40px; left: 40px; background: var(--secondary-color);
          color: var(--primary-dark); padding: 25px; border-radius: 30px; text-align: center;
          box-shadow: 0 20px 40px rgba(0,0,0,0.2);
          .number { display: block; font-size: 2.5rem; font-weight: 900; line-height: 1; margin-bottom: 5px; color: var(--primary-color); }
          .label { font-size: 0.8rem; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; }
        }
      }
    }


    /* Articles V3 */
    .bg-soft { background: #f8fafc; }
    /* Articles Prime */
    .articles-grid-prime {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 30px;
    }
    /* Farming Tips Carousel V4 */
    .articles-carousel-v4 {
      display: flex; gap: 30px; overflow-x: auto; scroll-behavior: smooth;
      padding: 20px 5px 40px; margin: 0 -5px; scrollbar-width: none;
      &::-webkit-scrollbar { display: none; }
    }
    .article-card-v4 {
      flex: 0 0 calc(33.333% - 20px); min-width: 320px; 
      @media (max-width: 992px) { flex: 0 0 calc(50% - 15px); }
      @media (max-width: 640px) { flex: 0 0 100%; }
      .card-inner-v4 { 
        background: white; border-radius: 24px; overflow: hidden;
        box-shadow: var(--shadow-sm); border: 1px solid rgba(0,0,0,0.05); transition: var(--transition);
        display: flex; flex-direction: column; height: 100%;
      }
      &:hover .card-inner-v4 { transform: translateY(-10px); box-shadow: var(--shadow-xl); border-color: var(--primary-color); }
      
      .article-image-box {
        height: 240px; position: relative; overflow: hidden;
        img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.8s; }
        .article-date-v4 {
          position: absolute; bottom: 20px; left: 20px; width: 60px; height: 60px;
          background: white; border-radius: 12px; display: flex; flex-direction: column;
          align-items: center; justify-content: center; box-shadow: var(--shadow-md);
          .day { font-size: 1.25rem; font-weight: 900; color: var(--secondary-color); line-height: 1; }
          .month { font-size: 0.7rem; font-weight: 700; color: var(--primary-color); text-transform: uppercase; }
        }
      }
      &:hover .article-image-box img { transform: scale(1.1); }
      
      .article-info-v4 {
        padding: 30px; flex-grow: 1; display: flex; flex-direction: column;
        .article-meta-v4 { display: flex; gap: 15px; color: var(--text-light); font-size: 0.85rem; margin-bottom: 15px; font-weight: 600; i { color: var(--primary-color); } }
        .article-title-v4 { font-size: 1.4rem; font-weight: 800; margin-bottom: 15px; line-height: 1.4; a { color: var(--secondary-color); &:hover { color: var(--primary-color); } } }
        .article-excerpt-v4 { color: var(--text-light); line-height: 1.6; margin-bottom: 25px; font-size: 0.95rem; flex-grow: 1; }
        .read-more-v4 {
          display: inline-flex; align-items: center; gap: 10px; color: var(--primary-color);
          font-weight: 800; font-size: 0.9rem; text-transform: uppercase; letter-spacing: 1px;
          i { transition: transform 0.3s; }
          &:hover i { transform: translateX(5px); }
          :host-context([dir="rtl"]) &:hover i { transform: translateX(-5px); }
        }
      }
    }
    
    /* Testimonials V4 */
    /* Testimonials V4 Marquee */
    .testimonials-marquee-wrapper { width: 100%; overflow: hidden; padding: 20px 0 40px; }
    
    .testimonials-marquee-track {
      display: flex;
      width: max-content;
      animation: testimonial-marquee-scroll 50s linear infinite;
      &:hover { animation-play-state: paused; }
    }
    :host-context([dir="rtl"]) .testimonials-marquee-track {
      animation: testimonial-marquee-scroll-rtl 50s linear infinite;
    }

    @keyframes testimonial-marquee-scroll {
      0% { transform: translateX(0); }
      100% { transform: translateX(-25%); } 
    }
    @keyframes testimonial-marquee-scroll-rtl {
      0% { transform: translateX(0); }
      100% { transform: translateX(25%); } 
    }

    .testimonial-card-v4 {
      flex-shrink: 0; width: 400px; margin-right: 30px;
      @include tablet { width: 350px; margin-right: 20px; }
      @include mobile { width: 300px; margin-right: 15px; }

      background: #f8fafc; padding: 40px; border-radius: 30px; border: 1px solid rgba(0,0,0,0.03);
      position: relative; transition: var(--transition);
      .quote-icon-v4 { font-size: 2rem; color: var(--primary-color); opacity: 0.2; margin-bottom: 20px; text-align: right; }
      .quote-text-v4 { font-size: 1.1rem; font-style: italic; color: var(--secondary-color); line-height: 1.8; margin-bottom: 30px; }
      .client-info-v4 { display: flex; align-items: center; gap: 15px; }
      .client-avatar-v4 { flex-shrink: 0; width: 50px; height: 50px; background: var(--primary-color); color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 1.2rem; }
      .client-name-v4 { h4 { font-size: 1rem; font-weight: 800; margin: 0; } span { font-size: 0.8rem; color: var(--text-light); } }
      
      &.active { background: white; box-shadow: var(--shadow-xl); border-color: var(--primary-color); transform: scale(1.02); }
      &:hover { border-color: var(--primary-color); transform: translateY(-5px); box-shadow: var(--shadow-lg); }
    }
    :host-context([dir="rtl"]) .testimonial-card-v4 {
       margin-right: 0; margin-left: 30px;
       .quote-icon-v4 { text-align: left; }
       @include tablet { margin-left: 20px; }
       @include mobile { margin-left: 15px; }
    }

    /* CTA Banner V4 */
    .cta-banner-card-v4 {
      position: relative; border-radius: 40px; overflow: hidden; min-height: 450px;
      display: flex; align-items: center; padding: 80px 100px;
      @media (max-width: 768px) { padding: 60px 30px; text-align: center; justify-content: center; }
      
      .cta-banner-bg-v4 {
        position: absolute; top:0; left:0; width:100%; height:100%; z-index:1;
        img { width: 100%; height: 100%; object-fit: cover; }
        .cta-banner-overlay-v4 { position: absolute; top:0; left:0; width:100%; height:100%; background: linear-gradient(to right, var(--secondary-color) 0%, rgba(6, 78, 59, 0.7) 100%); }
      }
      
      .cta-banner-content-v4 {
        position: relative; z-index: 10; max-width: 600px; color: white;
        h2 { font-size: clamp(2rem, 5vw, 3.5rem); font-weight: 900; margin-bottom: 25px; line-height: 1.1; }
        p { font-size: 1.2rem; opacity: 0.9; margin-bottom: 40px; line-height: 1.7; }
        .cta-banner-actions-v4 { display: flex; gap: 20px; @media (max-width: 640px) { flex-direction: column; } }
      }
    }
    .btn-outline-white { background: transparent; border: 2px solid white; color: white; &:hover { background: white; color: var(--secondary-color); } }

    /* CTA Prime */
    .cta-box-prime {
      position: relative;
      border-radius: 40px;
      overflow: hidden;
      background: var(--secondary-color);
      color: white;
      display: flex;
      align-items: center;
      min-height: 400px;
      .cta-content-prime {
        position: relative;
        z-index: 2;
        padding: 60px 100px;
        max-width: 700px;
        h2 { font-size: clamp(2rem, 5vw, 3.5rem); font-weight: 800; color: white; margin-bottom: 20px; line-height: 1.1; }
        p { font-size: 1.15rem; opacity: 0.9; margin-bottom: 35px; }
        .cta-actions-prime { display: flex; gap: 20px; flex-wrap: wrap; }
      }
      .cta-bg-prime { 
        position: absolute; top: 0; right: 0; width: 50%; height: 100%; z-index: 1; 
        @media (max-width: 992px) { width: 100%; opacity: 0.2; } 
        img { width: 100%; height: 100%; object-fit: cover; } 
        &::after { content: ''; position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: linear-gradient(to right, var(--secondary-color) 0%, transparent 100%); } 
      }
    }
    /* Partners Prime */
    .partners-prime {
      padding: 60px 0;
      background: var(--white);
      overflow: hidden;
    }
    .partners-carousel-prime {
      margin-top: 40px;
      position: relative;
      width: 100%;
      overflow: hidden;
      &::before, &::after {
        content: "";
        height: 100%;
        position: absolute;
        width: 100px;
        z-index: 2;
        pointer-events: none;
      }
      &::before { left: 0; background: linear-gradient(to right, white 0%, transparent 100%); }
      &::after { right: 0; background: linear-gradient(to left, white 0%, transparent 100%); }
    }
    .partners-track-prime {
      display: flex;
      width: max-content;
      animation: scroll-partners 40s linear infinite;
      &:hover { animation-play-state: paused; }
    }
    .partner-logo-prime {
      width: 200px;
      height: 100px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 40px;
      img { transform: scale(0.8); filter: grayscale(0); opacity: 1; }
    }
    @keyframes scroll-partners {
      0% { transform: translateX(0); }
      100% { transform: translateX(calc(-50%)); }
    }
    :host-context([dir="rtl"]) {
      .partners-track-prime { animation: scroll-partners-rtl 40s linear infinite; }
    }
    @keyframes scroll-partners-rtl {
      0% { transform: translateX(0); }
      100% { transform: translateX(calc(50%)); }
    }

    @media (max-width: 992px) {
      .hero-indicators, .hero-nav-btns { display: none; }
      .hero-prime .hero-bg-prime .hero-overlay-prime { 
        background: linear-gradient(to top, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.8) 100%); 
      }
      .hero-prime .hero-content-prime { text-align: center; margin: 0 auto; }
      .hero-prime .hero-actions-prime { justify-content: center; }
    }

    @media (max-width: 768px) {
      .cta-box-prime { border-radius: 24px; min-height: auto; flex-direction: column; .cta-content-prime { padding: 40px 20px; text-align: center; .cta-actions-prime { justify-content: center; } } .cta-bg-prime { position: relative; width: 100%; height: 250px; opacity: 1; &::after { background: var(--secondary-color); opacity: 0.7; } } }
      .partner-logo-prime { width: 150px; height: 80px; margin: 0 20px; img { max-width: 100px; } }
      .partners-carousel-prime::before, .partners-carousel-prime::after { width: 50px; }
    }
    
    .scroll-indicator {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      margin-top: 10px;
      opacity: 0.6;
      .scroll-track {
        width: 60px;
        height: 4px;
        background: rgba(0, 0, 0, 0.1);
        border-radius: 2px;
        margin-bottom: 8px;
        position: relative;
        overflow: hidden;
        &::after {
          content: ''; position: absolute; top: 0; left: 0; height: 100%; width: 30%;
          background: var(--p-green); border-radius: 2px;
          animation: scrollHint 2s infinite;
        }
      }
      .scroll-text { font-size: 0.85rem; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; display: flex; align-items: center; gap: 5px; }
      .arrow { animation: moveRight 1.5s infinite; }
    }
    @keyframes scrollHint { 0% { left: 0; } 50% { left: 70%; } 100% { left: 0; } }
    @keyframes moveRight { 0%, 100% { transform: translateX(0); } 50% { transform: translateX(5px); } }

    .view-all-container { margin-top: 40px; display: flex; justify-content: center; }

    /* Lightbox Premium Implementation */
    @keyframes fadeIn {
      from { opacity: 0; transform: scale(0.95); }
      to { opacity: 1; transform: scale(1); }
    }

    .lightbox {
      position: fixed;
      top: 0; left: 0; width: 100%; height: 100%;
      z-index: 10000;
      opacity: 0; visibility: hidden; transition: all 0.4s;
      &.active { opacity: 1; visibility: visible; }
      
      .lightbox-overlay {
        width: 100%; height: 100%;
        background: rgba(0,0,0,0.95);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 40px;
        backdrop-filter: blur(10px);
      }
      
      .lightbox-content {
        position: relative;
        width: 100%;
        height: 100%;
        display: flex; 
        align-items: center; 
        justify-content: center;
        gap: 20px;

        .media-wrapper {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          max-height: 85vh;
          
          .lightbox-img {
            max-width: 100%;
            max-height: 75vh;
            border-radius: 20px;
            box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5);
            object-fit: contain;
            animation: fadeIn 0.3s ease;
          }

          .lightbox-caption {
            margin-top: 20px;
            background: rgba(0, 0, 0, 0.6);
            padding: 15px 30px;
            border-radius: 20px;
            text-align: center;
            color: white;
            backdrop-filter: blur(5px);
            h4 { margin: 0; font-size: 1.5rem; color: var(--p-green); }
            p { margin: 5px 0 0; opacity: 0.9; }
          }
        }

        .nav-btn {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          background: rgba(255,255,255,0.15);
          border: none !important;
          color: white !important;
          width: 70px;
          height: 70px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          font-size: 1.8rem;
          z-index: 100;
          backdrop-filter: blur(5px);
          
          &:hover {
            background: var(--p-green);
            transform: translateY(-50%) scale(1.1);
            box-shadow: 0 0 30px rgba(132, 204, 22, 0.5);
          }

          &.prev { 
            left: 20px; 
            :host-context([dir="rtl"]) & { left: auto; right: 20px; }
          }
          &.next { 
            right: 20px;
            :host-context([dir="rtl"]) & { right: auto; left: 20px; }
          }
        }

        .lightbox-footer {
          position: absolute;
          top: 20px;
          width: 100%;
          display: flex;
          justify-content: space-between;
          padding: 0 40px;
          align-items: center;
          
          .lightbox-counter {
            color: white;
            font-weight: 800;
            font-size: 1.2rem;
            background: rgba(0,0,0,0.5);
            padding: 8px 16px;
            border-radius: 30px;
            letter-spacing: 2px;
            &.desktop-only { display: block; }
          }

          .close-lightbox {
            background: rgba(255,255,255,0.1);
            border: none;
            color: white;
            font-size: 2.5rem;
            cursor: pointer;
            width: 55px;
            height: 55px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
            transition: all 0.3s ease;
            line-height: 1;
            
            &:hover {
              background: #ef4444;
              transform: rotate(90deg);
            }
          }
        }

        .mobile-controls {
          display: none;
        }
      }
    }

    @media (max-width: 768px) {
      .lightbox {
        .lightbox-overlay { padding: 0; }
        .lightbox-content {
          flex-direction: column;
          gap: 0;
          justify-content: flex-start;
          padding-top: 60px;

          .media-wrapper {
            max-height: 65vh;
            width: 100%;
            .lightbox-img { 
              max-height: 65vh; 
              border-radius: 0;
              width: 100%;
              object-fit: contain;
            }
            .lightbox-caption {
              width: 90%;
              padding: 15px;
              h4 { font-size: 1.2rem; }
              p { font-size: 0.9rem; }
            }
          }

          .nav-btn { display: none !important; }
          .desktop-only { display: none !important; }

          .lightbox-footer {
            top: 10px;
            padding: 0 10px;
            .close-lightbox { background: rgba(0,0,0,0.6); }
          }
          
          .media-wrapper { order: 1; }
          
          .mobile-controls {
            display: flex;
            order: 2;
            width: 95%;
            max-width: 400px;
            background: rgba(0, 0, 0, 0.4);
            backdrop-filter: blur(15px);
            margin: 30px auto;
            border-radius: 50px;
            padding: 10px;
            align-items: center;
            justify-content: space-between;
            border: 1px solid rgba(255,255,255,0.1);
            box-shadow: 0 10px 30px rgba(0,0,0,0.3);

            .mobile-nav-btn {
              background: var(--p-green);
              border: none;
              color: white;
              width: 50px;
              height: 50px;
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 1.2rem;
              box-shadow: 0 5px 15px rgba(132, 204, 22, 0.3);
              &:active { transform: scale(0.9); }
            }

            .mobile-counter {
              color: white;
              font-weight: 800;
              font-size: 1.1rem;
              letter-spacing: 2px;
            }
          }
        }
      }
    }

    /* Gallery Grid */
    .gallery-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 20px;
      @media (max-width: 992px) { grid-template-columns: repeat(2, 1fr); }
      @media (max-width: 576px) { grid-template-columns: 1fr; }
    }
    .gallery-item {
      position: relative;
      height: 300px;
      border-radius: 20px;
      overflow: hidden;
      cursor: pointer;
      box-shadow: 0 10px 20px rgba(0,0,0,0.05);
      img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1); }
      .gallery-overlay {
        position: absolute; top: 0; left: 0; width: 100%; height: 100%;
        background: rgba(6, 78, 59, 0.6);
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        opacity: 0; transition: all 0.4s;
        .zoom-icon-box { 
          width: 50px; height: 50px; background: var(--p-green); color: white; border-radius: 50%;
          display: flex; align-items: center; justify-content: center; font-size: 1.2rem;
          transform: scale(0.5); transition: all 0.4s 0.1s;
        }
      }
      .gallery-info {
        position: absolute; bottom: 20px; left: 20px; right: 20px; color: white; text-align: center;
        transform: translateY(20px); transition: all 0.4s 0.2s;
        h4 { font-size: 1.1rem; color: white; margin: 0; }
      }
      &:hover {
        img { transform: scale(1.1); }
        .gallery-overlay { opacity: 1; }
        .zoom-icon-box { transform: scale(1); }
        .gallery-info { transform: translateY(0); }
      }
    }
    
    .gallery-footer-v2 {
      margin-top: 50px;
      display: flex;
      justify-content: center;
    }

    /* Animations */
    .animate-reveal { opacity: 0; transform: translateY(30px); animation: reveal 1s forwards; }
    .animate-on-scroll {
      opacity: 0;
      transform: translateY(40px);
      transition: all 0.8s cubic-bezier(0.4, 0, 0.2, 1);
      &.active { opacity: 1; transform: translateY(0); }
    }

    /* RTL Adjustments */
    :host-context([dir="rtl"]) .slide-overlay { background: linear-gradient(to left, rgba(0, 0, 0, 0.8) 0%, rgba(0, 0, 0, 0.2) 100%); }
    :host-context([dir="rtl"]) .story-image .image-badge { right: auto; left: 40px; }
    :host-context([dir="rtl"]) .banana-image-side .floating-badge { right: auto; left: -30px; @media (max-width: 576px) { left: 20px; } }
    :host-context([dir="rtl"]) .banana-content-side { text-align: right; @media (max-width: 768px) { text-align: center; } }
    :host-context([dir="rtl"]) .carousel-nav .nav-btn.prev svg { transform: rotate(180deg); }
    :host-context([dir="rtl"]) .carousel-nav .nav-btn.next svg { transform: rotate(180deg); }
    :host-context([dir="rtl"]) .cta-bg-v2 {
      right: auto;
      left: 0; 
      &::after { background: linear-gradient(to left, var(--p-dark) 0%, transparent 100%); }
    }
    :host-context([dir="rtl"]) .section-header-v2.flex-between { flex-direction: row-reverse; }
    :host-context([dir="rtl"]) .product-card-v2 .product-body-v2 { text-align: right; }
    :host-context([dir="rtl"]) .article-card-v2 .article-content-v2 { text-align: right; }
    :host-context([dir="rtl"]) .agri-gallery .gallery-info { text-align: right; }
    :host-context([dir="rtl"]) .cta-content-v2 { text-align: right; }

    /* RTL Scroll Indicator */
    :host-context([dir="rtl"]) .scroll-indicator .arrow { transform: scaleX(-1); animation: moveLeft 1.5s infinite; }
    :host-context([dir="rtl"]) .scroll-indicator .scroll-track::after { animation: scrollHintRTL 2s infinite; }

    @keyframes moveLeft { 0%, 100% { transform: scaleX(-1) translateX(0); } 50% { transform: scaleX(-1) translateX(5px); } }
    @keyframes scrollHintRTL { 0% { right: 0; left: auto; } 50% { right: 70%; left: auto; } 100% { right: 0; left: auto; } }
    
    @keyframes reveal {
      from { opacity: 0; transform: translateY(30px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: scale(0.95); }
      to { opacity: 1; transform: scale(1); }
    }
  `]
})
export class HomeComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('productsGrid') productsGrid!: ElementRef;
  @ViewChild('trendingGrid') trendingGrid!: ElementRef;
  @ViewChild('newArrivalsGrid') newArrivalsGrid!: ElementRef;
  @ViewChild('articlesGrid') articlesGrid!: ElementRef;

  showProductScroll = false;
  showArticleScroll = false;
  isLightboxOpen = false;
  selectedImage: Gallery | null = null;
  currentIndex = -1;

  // Hero Carousel Logic
  activeSlideIndex = 0;
  heroSlides: { title: string, desc: string, image: string, link: string, isDynamic?: boolean }[] = [
    { title: 'HOME.HERO_TITLE_1', desc: 'HOME.HERO_DESC_1', image: 'assets/images/fasila_hero_1.png', link: '/products' },
    { title: 'HOME.HERO_TITLE_2', desc: 'HOME.HERO_DESC_2', image: 'assets/images/fasila_hero_2.png', link: '/products' },
    { title: 'HOME.HERO_TITLE_3', desc: 'HOME.HERO_DESC_3', image: 'assets/images/fasila_hero_4.png', link: '/products' }
  ];
  private heroInterval: any;

  homeCategories: any[] = [];

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    if (this.isLightboxOpen) {
      if (event.key === 'ArrowRight') {
        this.nextMedia();
      } else if (event.key === 'ArrowLeft') {
        this.prevMedia();
      } else if (event.key === 'Escape') {
        this.closeLightbox();
      }
    }
  }

  featuredProducts: ProductSummary[] = [];
  featuredReviews: Review[] = [];
  displayTestimonials: any[] = [];

  loadFeaturedReviews() {
    this.reviewService.getFeaturedReviews().subscribe(reviews => {
      this.featuredReviews = reviews;
      if (reviews && reviews.length > 0) {
        this.displayTestimonials = reviews;
      } else {
        this.updateFallbackTestimonials();
      }
    }, error => {
      console.error('Error loading featured reviews:', error);
      this.updateFallbackTestimonials();
    });
  }

  updateFallbackTestimonials() {
    if (this.featuredReviews && this.featuredReviews.length > 0) return;

    this.displayTestimonials = [
      {
        customerName: this.translate.instant('HOME.CLIENT_1'),
        content: this.translate.instant('HOME.TESTIMONIAL_1'),
        rating: 5,
        productName: 'Verified Farmer'
      },
      {
        customerName: this.translate.instant('HOME.CLIENT_2'),
        content: this.translate.instant('HOME.TESTIMONIAL_2'),
        rating: 5,
        productName: 'Agriculture Enthusiast'
      },
      {
        customerName: this.translate.instant('HOME.CLIENT_3'),
        content: this.translate.instant('HOME.TESTIMONIAL_3'),
        rating: 4,
        productName: 'Commercial Producer'
      }
    ];
  }


  trendingProducts: ProductSummary[] = [];
  newArrivalProducts: ProductSummary[] = [];
  latestArticles: ArticleSummary[] = [];
  galleryItems: Gallery[] = [];
  partners: Partner[] = [];
  private staticPartners = [
    { name: 'EcoFarm', logoUrl: 'assets/images/partners/eco_farm.svg' },
    { name: 'AgriTech', logoUrl: 'assets/images/partners/agri_tech.svg' },
    { name: 'GreenSoil', logoUrl: 'assets/images/partners/green_soil.svg' },
    { name: 'BioHarvest', logoUrl: 'assets/images/partners/bio_harvest.svg' },
    { name: 'NatureGrow', logoUrl: 'assets/images/partners/nature_grow.svg' }
  ];




  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private articleService: ArticleService,
    private galleryService: GalleryService,
    private partnerService: PartnerService,
    private el: ElementRef,
    private renderer: Renderer2,
    private seoService: SeoService,
    private translate: TranslateService,
    private cartService: CartService,
    private favoritesService: FavoritesService,
    private authService: AuthService,
    private reviewService: ReviewService
  ) { }

  get currentLang(): string {
    return this.translate.currentLang || 'ar';
  }


  private updateSeoTags(): void {
    this.seoService.updateTags({
      title: this.translate.instant('NAV.HOME'),
      description: this.translate.instant('SEO.HOME_DESC'),
      keywords: this.translate.instant('SEO.HOME_KEYWORDS')
    });
  }

  private observer: IntersectionObserver | null = null;

  ngOnInit(): void {
    this.startHeroTimer();
    // Set Home SEO tags
    this.translate.onLangChange.subscribe(() => {
      this.updateSeoTags();
      this.updateFallbackTestimonials();
    });
    this.updateSeoTags();
    this.loadFeaturedReviews();

    // Fetch products
    this.productService.getAll().subscribe({
      next: (res) => {
        const products = res.items || [];
        if (Array.isArray(products)) {
          this.featuredProducts = products.filter(p => p.isFeatured).slice(0, 8);
          if (this.featuredProducts.length === 0) {
            this.featuredProducts = products.slice(0, 8);
          }
          // Re-initialize animations after DOM update
          setTimeout(() => {
            this.initScrollAnimations();
            this.checkScrolls();
          }, 200);
        } else {
        }
      },
    });

    this.productService.getTrending().subscribe({
      next: (products) => {
        this.trendingProducts = products || [];
        setTimeout(() => {
          this.initScrollAnimations();
        }, 200);
      }
    });

    this.productService.getNewArrivals().subscribe({
      next: (products) => {
        this.newArrivalProducts = products || [];
        setTimeout(() => {
          this.initScrollAnimations();
        }, 200);
      }
    });

    // Fetch latest articles
    this.articleService.getAll().subscribe({
      next: (articles) => {
        if (Array.isArray(articles)) {
          this.latestArticles = articles.filter(a => a.isActive && a.isFeatured).slice(0, 8);
          if (this.latestArticles.length === 0 && articles.length > 0) {
            this.latestArticles = articles.slice(0, 8);
          }
          // Re-initialize animations after DOM update
          setTimeout(() => {
            this.initScrollAnimations();
            this.checkScrolls();
          }, 200);
        } else {
        }
      },
    });


    // Fetch partners
    this.partnerService.getActive().subscribe({
      next: (partners) => {
        if (Array.isArray(partners) && partners.length > 0) {
          this.partners = partners.slice(0, 15);
        } else {
          // Fallback
          this.partners = this.staticPartners.map((p, i) => ({
            id: i,
            nameAr: p.name,
            nameEn: p.name,
            logoUrl: p.logoUrl,
            displayOrder: i,
            isActive: true,
            createdAt: new Date()
          }));
        }
        setTimeout(() => this.initScrollAnimations(), 200);
      },
      error: (err) => {
        this.partners = this.staticPartners.map((p, i) => ({
          id: i,
          nameAr: p.name,
          nameEn: p.name,
          logoUrl: p.logoUrl,
          displayOrder: i,
          isActive: true,
          createdAt: new Date()
        }));
      }
    });

    // Fetch categories dynamically
    this.categoryService.getAll(CategoryType.Product).subscribe({
      next: (cats) => {
        const iconMap: { [key: string]: string } = {
          'fruit': 'fas fa-apple-alt',
          'vegetable': 'fas fa-carrot',
          'fertilizer': 'fas fa-vial',
          'tool': 'fas fa-tools',
          'greenhouse': 'fas fa-leaf',
          'irrigation': 'fas fa-tint',
          'seedling': 'fas fa-seedling',
          'pesticide': 'fas fa-bug',
          'equipment': 'fas fa-tractor'
        };

        const imageMap: { [key: string]: string } = {
          'fruit': 'assets/images/fasila_hero_1.png',
          'vegetable': 'assets/images/fasila_hero_2.png',
          'fertilizer': 'assets/images/hero-2.png',
          'tool': 'assets/images/fasila_hero_4.png',
          'greenhouse': 'assets/images/watering-aloe-vera-768x512.jpg',
          'irrigation': 'assets/images/fasila_hero_1.png',
          'seedling': 'assets/images/fasila_hero_3.png',
          'pesticide': 'assets/images/fasila_hero_2.png'
        };

        this.homeCategories = cats.filter(c => c.isActive).slice(0, 6).map(c => {
          const nameEn = (c.nameEn || '').toLowerCase();
          const nameAr = (c.nameAr || '').toLowerCase();
          let icon = 'fas fa-seedling';
          let image = 'assets/images/fasila_hero_1.png';

          for (const [k, v] of Object.entries(iconMap)) {
            if (nameEn.includes(k) || nameAr.includes(k)) { icon = v; break; }
          }
          for (const [k, v] of Object.entries(imageMap)) {
            if (nameEn.includes(k) || nameAr.includes(k)) { image = v; break; }
          }

          return {
            id: c.id,
            title: this.currentLang === 'ar' ? c.nameAr : c.nameEn,
            icon: icon,
            image: c.imageUrl || image,
            category: c
          };
        });

        setTimeout(() => this.initScrollAnimations(), 200);
      }
    });

    const user = this.authService.currentUserValue;
    if (user) {
      this.favoritesService.getFavorites(user.id).subscribe();
    }
  }

  ngAfterViewInit(): void {
    this.initScrollAnimations();
    setTimeout(() => this.checkScrolls(), 500);
  }

  ngOnDestroy(): void {
    this.stopHeroTimer();
    if (this.observer) {
      this.observer.disconnect();
    }
  }

  // Hero Carousel Methods
  startHeroTimer() {
    this.stopHeroTimer();
    this.heroInterval = setInterval(() => {
      this.nextSlide();
    }, 6000);
  }

  stopHeroTimer() {
    if (this.heroInterval) {
      clearInterval(this.heroInterval);
    }
  }

  nextSlide() {
    this.activeSlideIndex = (this.activeSlideIndex + 1) % this.heroSlides.length;
  }

  prevSlide() {
    this.activeSlideIndex = (this.activeSlideIndex - 1 + this.heroSlides.length) % this.heroSlides.length;
  }

  goToSlide(index: number) {
    this.activeSlideIndex = index;
    this.startHeroTimer();
  }

  scrollProduct(direction: 'left' | 'right') {
    this.scrollGrid(this.productsGrid, direction);
  }

  scrollTrending(direction: 'left' | 'right') {
    this.scrollGrid(this.trendingGrid, direction);
  }

  scrollNewArrival(direction: 'left' | 'right') {
    this.scrollGrid(this.newArrivalsGrid, direction);
  }

  scrollArticle(direction: 'left' | 'right') {
    this.scrollGrid(this.articlesGrid, direction, 400);
  }

  private scrollGrid(grid: ElementRef, direction: 'left' | 'right', scrollAmount: number = 350) {
    if (grid && grid.nativeElement) {
      grid.nativeElement.scrollBy({
        left: direction === 'right' ? scrollAmount : -scrollAmount,
        behavior: 'smooth'
      });
    }
  }



  private checkScrolls(): void {
    if (this.productsGrid && this.productsGrid.nativeElement) {
      const el = this.productsGrid.nativeElement;
      this.showProductScroll = el.scrollWidth > el.clientWidth;
    }
    if (this.articlesGrid && this.articlesGrid.nativeElement) {
      const el = this.articlesGrid.nativeElement;
      this.showArticleScroll = el.scrollWidth > el.clientWidth;
    }
  }

  private initScrollAnimations(): void {
    // Disconnect existing observer if any
    if (this.observer) {
      this.observer.disconnect();
    }

    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          this.renderer.addClass(entry.target, 'active');
        }
      });
    }, { threshold: 0.1 });

    const elements = this.el.nativeElement.querySelectorAll('.animate-on-scroll');
    elements.forEach((el: HTMLElement) => this.observer?.observe(el));
  }



  openLightbox(index: number) {
    this.currentIndex = index;
    this.updateLightboxMedia();
    this.isLightboxOpen = true;
    this.renderer.setStyle(document.body, 'overflow', 'hidden');
  }

  updateLightboxMedia() {
    this.selectedImage = this.galleryItems[this.currentIndex];
  }

  nextMedia() {
    if (this.galleryItems.length === 0) return;
    this.currentIndex = (this.currentIndex + 1) % this.galleryItems.length;
    this.updateLightboxMedia();
  }

  prevMedia() {
    if (this.galleryItems.length === 0) return;
    this.currentIndex = (this.currentIndex - 1 + this.galleryItems.length) % this.galleryItems.length;
    this.updateLightboxMedia();
  }

  closeLightbox() {
    this.isLightboxOpen = false;
    this.currentIndex = -1;
    this.renderer.setStyle(document.body, 'overflow', 'auto');
  }

  slugify(text: string): string {
    return this.seoService.slugify(text);
  }

  addToCart(product: ProductSummary, event: Event) {
    event.preventDefault();
    event.stopPropagation();

    // Map ProductSummary to simple Product object for cart
    const prod: Product = {
      id: product.id,
      nameAr: product.nameAr,
      nameEn: product.nameEn,
      price: product.price,
      imageUrl: product.imageUrl,
      // Minimal required fields by CartService.addToCart (which uses Product interface)
      descriptionAr: '',
      descriptionEn: '',
      usageInstructionsAr: '',
      usageInstructionsEn: '',
      categoryId: product.categoryId,
      categoryName: product.categoryName,
      isActive: product.isActive,
      isFeatured: product.isFeatured,
      stockQuantity: product.stockQuantity,
      createdAt: product.createdAt,
      productImages: [],
      productSpecifications: [],
      averageRating: 0,
      reviewCount: 0,
      reviews: []
    };

    this.cartService.addToCart(prod, 1);
  }

  isFavorite(productId: number): boolean {
    return this.favoritesService.isFavorite(productId);
  }

  toggleFavorite(product: ProductSummary, event: Event) {
    event.preventDefault();
    event.stopPropagation();

    const user = this.authService.currentUserValue;
    if (!user) {
      window.location.href = '/login';
      return;
    }

    this.favoritesService.toggleFavorite(user.id, product.id).subscribe();
  }
}

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { CategoryService } from '../../services/category.service';
import { Product, ProductSummary, Category, CategoryType } from '../../models';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';
import { SeoService } from '../../core/services/seo.service';
import { CartService } from '../../core/services/cart.service';
import { FavoritesService } from '../../core/services/favorites.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, TranslateModule],
  template: `
    <div class="products-page-prime">
      <div class="container">
        <!-- Page Header -->
        <div class="page-header-prime animate-on-scroll">
          <h1 class="title-prime">{{ viewMode === 'categories' ? ('PRODUCTS.TITLE' | translate) : (currentLang === 'ar' ? selectedCategory?.nameAr : selectedCategory?.nameEn) }}</h1>
        </div>

        <!-- Categories View -->
        <div *ngIf="viewMode === 'categories'" class="categories-grid-v4">
          <div *ngFor="let cat of categories; let i = index" 
               class="category-card-v4 animate-on-scroll" 
               (click)="selectCategory(cat)">
            <div class="cat-image-box">
              <img [src]="cat.imageUrl || getPlaceholderImage(cat)" [alt]="currentLang === 'ar' ? cat.nameAr : cat.nameEn" class="img-cover">
              <div class="cat-overlay-v4"></div>
              <div class="category-badge-prime">
                   {{ getProductCount(cat) }} {{ 'PRODUCTS.PRODUCT_COUNT_LABEL' | translate }}
              </div>
              <div class="cat-icon-v4"><i [class]="getCategoryIcon(cat)"></i></div>
            </div>
            <div class="cat-info-v4">
              <h3>{{ currentLang === 'ar' ? cat.nameAr : cat.nameEn }}</h3>
              <p>{{ (currentLang === 'ar' ? cat.descriptionAr : cat.descriptionEn) | slice:0:70 }}{{ (currentLang === 'ar' ? (cat.descriptionAr.length || 0) : (cat.descriptionEn.length || 0)) > 70 ? '...' : '' }}</p>
              <button class="cat-btn-v4">{{ 'PRODUCTS.EXPLORE_CATEGORY' | translate }} <i class="fas fa-arrow-right"></i></button>
            </div>
          </div>
        </div>

        <!-- Products View -->
        <div *ngIf="viewMode === 'products'" class="products-view-prime">
          <div class="toolbar-prime animate-on-scroll">
            <button class="back-link-prime" (click)="viewMode = 'categories'">
               <i class="fas fa-chevron-left me-2"></i> {{ 'PRODUCTS.BACK_TO_CATEGORIES' | translate }}
            </button>
            
            <div class="search-filter-prime">
              <div class="search-wrapper-prime">
                <i class="fas fa-search"></i>
                <input type="text" [(ngModel)]="searchTerm" (input)="filterProducts()" [placeholder]="'PRODUCTS.SEARCH_PLACEHOLDER' | translate">
              </div>
            </div>
          </div>

          <div class="products-grid-prime" #productsGrid>
            <div *ngFor="let product of pagedProducts" class="product-card-prime animate-on-scroll">
              <div class="card-inner">
                <div class="product-image-box" [routerLink]="['/products', product.id, slugify(currentLang === 'ar' ? product.nameAr : product.nameEn)]" style="cursor: pointer;">
                  <img [src]="product.imageUrl || 'assets/images/generated/fertilizers.png'" [alt]="currentLang === 'ar' ? product.nameAr : product.nameEn" class="product-img-prime">
                    <div class="product-badge-prime" *ngIf="product.isFeatured">{{ 'PRODUCTS.FEATURED' | translate }}</div>
                    
                    <button class="persistent-fav-btn" 
                            (click)="toggleFavorite(product, $event)" 
                            [title]="'PRODUCTS.FAVORITE' | translate">
                      <i class="fa-heart" [class.fas]="isFavorite(product.id)" [class.far]="!isFavorite(product.id)"></i>
                    </button>

                    <div class="product-overlay-actions">
                      <button class="action-btn-prime" (click)="addToCart(product, $event)" [title]="'CART.ADD_TO_CART' | translate">
                        <i class="fas fa-shopping-cart"></i>
                      </button>
                    <a [routerLink]="['/products', product.id, slugify(currentLang === 'ar' ? product.nameAr : product.nameEn)]" class="action-btn-prime" [title]="'PRODUCTS.DETAILS' | translate">
                      <i class="fas fa-eye"></i>
                    </a>
                  </div>
                </div>
                <div class="product-info-prime">
                  <span class="category-prime">{{ currentLang === 'ar' ? product.categoryNameAr : product.categoryNameEn }}</span>
                  <h3 class="product-title-prime">
                    <a [routerLink]="['/products', product.id, slugify(currentLang === 'ar' ? product.nameAr : product.nameEn)]">
                      {{ currentLang === 'ar' ? product.nameAr : product.nameEn }}
                    </a>
                  </h3>
                  <div class="product-meta-prime">
                    <div class="price-box-prime">
                      <span class="currency-prime">{{ 'PRODUCT_DETAILS.SR' | translate }}</span>
                      <span class="amount-prime">{{ product.price }}</span>
                    </div>
                    <button class="add-to-cart-simple-prime" (click)="addToCart(product, $event)">
                      <i class="fas fa-plus"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Pagination -->
          <div class="pagination-prime animate-on-scroll" *ngIf="totalPages > 1">
            <button class="nav-page-prime" [disabled]="currentPage === 1" (click)="onPageChange(currentPage - 1)">
              <i class="fas fa-chevron-left"></i>
            </button>
            <div class="page-numbers-prime">
              <button *ngFor="let page of getPages()" 
                      class="num-page-prime" 
                      [class.active]="page === currentPage" 
                      (click)="onPageChange(page)">
                {{ page }}
              </button>
            </div>
            <button class="nav-page-prime" [disabled]="currentPage === totalPages" (click)="onPageChange(currentPage + 1)">
              <i class="fas fa-chevron-right"></i>
            </button>
          </div>

          <div *ngIf="pagedProducts.length === 0" class="no-results-prime animate-on-scroll">
            <div class="no-results-icon-prime"><i class="fas fa-box-open"></i></div>
            <h3>{{ 'PRODUCTS.NO_RESULTS' | translate }}</h3>
            <button class="btn btn-primary" (click)="resetFilters()">{{ 'PRODUCTS.CLEAR_SEARCH' | translate }}</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    @use 'abstracts' as *;
    .products-page-prime {
      padding: 140px 0 100px;
      background: radial-gradient(circle at 10% 20%, rgba(16, 185, 129, 0.05) 0%, transparent 40%),
                  radial-gradient(circle at 90% 80%, rgba(250, 204, 21, 0.05) 0%, transparent 40%),
                  #fcfdfd;
      min-height: 100vh;
      position: relative;
      &::before {
        content: ''; position: absolute; top: 0; left: 0; width: 100%; height: 400px;
        background: linear-gradient(180deg, rgba(250, 204, 21, 0.05) 0%, transparent 100%);
        pointer-events: none;
      }
    }
    
    .page-header-prime { 
      text-align: center; margin-bottom: 40px; position: relative; z-index: 10;
      @include mobile { margin-bottom: 30px; }
      .tagline-prime { font-size: 0.85rem; letter-spacing: 3px; color: var(--primary-color); }
      .title-prime { font-size: clamp(2.2rem, 7vw, 4rem); margin-bottom: 15px; color: var(--secondary-color); font-weight: 900; }
      .desc-prime { color: #52616b; max-width: 650px; font-weight: 500; }
    }
    .header-line-prime { width: 60px; height: 5px; background: var(--primary-color); margin: 0 auto; border-radius: 10px; opacity: 0.8; }

    /* Categories Grid V4 (Synced with Home) */
    .categories-grid-v4 {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 30px;
      @include mobile { grid-template-columns: 1fr; gap: 20px; }
    }
    .category-card-v4 {
      position: relative; height: 380px; border-radius: 24px; overflow: hidden;
      cursor: pointer; box-shadow: var(--shadow-sm); transition: var(--transition);
      
      .cat-image-box {
        position: absolute; top: 0; left: 0; width: 100%; height: 100%;
        img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.8s; }
        .cat-overlay-v4 { 
          position: absolute; top: 0; left: 0; width: 100%; height: 100%; 
          background: linear-gradient(to top, rgba(6, 78, 59, 1) 0%, rgba(202, 138, 4, 0.5) 60%, transparent 100%); 
        }
        .cat-icon-v4 {
          position: absolute; top: 30px; right: 30px; width: 50px; height: 50px;
          background: rgba(255,255,255,0.2); backdrop-filter: blur(10px); border-radius: 12px;
          display: flex; align-items: center; justify-content: center; color: white; font-size: 1.25rem;
          z-index: 5; transition: var(--transition); border: 1px solid rgba(255,255,255,0.3);
        }
        .category-badge-prime {
          position: absolute; top: 30px; left: 30px;
          background: var(--primary-color); color: white;
          padding: 6px 14px; border-radius: 30px; font-weight: 700; font-size: 0.75rem;
          box-shadow: 0 4px 15px rgba(16, 185, 129, 0.3); z-index: 5;
        }
      }
      
      .cat-info-v4 {
        position: absolute; bottom: 0; left: 0; width: 100%; padding: 30px; z-index: 10;
        h3 { color: white; font-size: 1.5rem; font-weight: 800; margin-bottom: 8px; }
        p { color: rgba(255,255,255,0.8); font-size: 0.9rem; line-height: 1.6; margin-bottom: 20px; }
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
      
      :host-context([dir="rtl"]) & {
        .cat-icon-v4 { right: auto; left: 30px; }
        .category-badge-prime { left: auto; right: 30px; }
      }
    }

    /* Toolbar Prime */
    .toolbar-prime {
      display: flex; justify-content: space-between; align-items: center;
      margin-bottom: 50px; flex-wrap: wrap; gap: 20px;
      padding: 0 5px;
    }
    .back-link-prime {
      background: rgba(255,255,255,0.7); backdrop-filter: blur(10px); 
      border: 1px solid rgba(0,0,0,0.05); padding: 10px 20px; border-radius: 12px;
      font-weight: 700; color: var(--secondary-color);
      cursor: pointer; font-size: 0.9rem; display: flex; align-items: center;
      transition: var(--transition); box-shadow: var(--shadow-sm);
      i { color: var(--primary-color); }
      &:hover { background: white; color: var(--primary-color); transform: translateX(-5px); box-shadow: var(--shadow-md); }
    }
    .search-filter-prime {
      flex: 1; max-width: 450px;
      .search-wrapper-prime {
        background: white; padding: 14px 25px; border-radius: 15px; 
        display: flex; align-items: center; gap: 15px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.04); border: 1px solid rgba(0,0,0,0.05);
        i { color: var(--primary-color); font-size: 1rem; opacity: 0.7; }
        input { border: none; outline: none; width: 100%; font-size: 0.95rem; color: var(--secondary-color); font-weight: 600; &::placeholder { color: #94a3b8; } }
      }
    }

    /* Products Grid Prime */
    .products-grid-prime {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 35px;
      margin-bottom: 70px;
      @include mobile { grid-template-columns: 1fr; gap: 20px; }
    }
    .product-card-prime {
      .card-inner {
        background: white; border-radius: 24px; overflow: hidden;
        box-shadow: 0 15px 45px rgba(0,0,0,0.04); border: 1px solid rgba(0,0,0,0.03);
        transition: var(--transition); height: 100%; display: flex; flex-direction: column;
      }
      &:hover .card-inner { transform: translateY(-12px); box-shadow: 0 25px 60px rgba(6, 78, 59, 0.08); border-color: rgba(16, 185, 129, 0.2); }
      
      .product-image-box {
        position: relative; height: 320px; overflow: hidden; background: #fdfdfd;
        .product-img-prime { width: 100%; height: 100%; object-fit: cover; transition: transform 0.8s cubic-bezier(0.16, 1, 0.3, 1); }
        .product-badge-prime { position: absolute; top: 18px; left: 18px; background: var(--primary-color); color: white; padding: 5px 15px; border-radius: 50px; font-weight: 800; font-size: 0.7rem; z-index: 5; box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3); }
        
        .persistent-fav-btn {
          position: absolute; top: 15px; right: 15px; z-index: 15;
          width: 42px; height: 42px; border-radius: 50%;
          background: rgba(255, 255, 255, 0.9); backdrop-filter: blur(5px);
          color: #ef4444; border: 1px solid rgba(0,0,0,0.05); font-size: 1.2rem; cursor: pointer; transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 5px 15px rgba(0,0,0,0.08);
          &:hover { transform: scale(1.15); background: white; box-shadow: 0 8px 25px rgba(0,0,0,0.12); }
          .fas.fa-heart { color: #ef4444; animation: heartBeat 0.3s; }
          .far.fa-heart { color: #94a3b8; }
        }
        
        .product-overlay-actions {
          position: absolute; top: 0; left: 0; width: 100%; height: 100%;
          background: linear-gradient(180deg, transparent 0%, rgba(202, 138, 4, 0.3) 50%, rgba(6, 78, 59, 0.6) 100%);
          display: flex; align-items: center; justify-content: center;
          gap: 15px; opacity: 0; transition: all 0.4s ease; z-index: 10;
          transform: translateY(20px);
        }
      }
      &:hover .product-img-prime { transform: scale(1.1); }
      &:hover .product-overlay-actions { opacity: 1; transform: translateY(0); }
      
      .action-btn-prime {
        width: 48px; height: 48px; border-radius: 14px; background: white; color: var(--secondary-color);
        border: none; display: flex; align-items: center; justify-content: center; font-size: 1.2rem;
        cursor: pointer; transition: var(--transition); box-shadow: var(--shadow-md);
        &:hover { background: var(--primary-color); color: white; transform: rotate(10deg) scale(1.15); }
      }

      .product-info-prime {
        padding: 25px; flex-grow: 1; display: flex; flex-direction: column;
        @include mobile { padding: 15px; }
        .category-prime { font-size: 0.7rem; font-weight: 800; color: var(--primary-color); text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 10px; display: block; opacity: 0.8; }
        .product-title-prime {
          font-size: 1.25rem; font-weight: 800; margin-bottom: 15px; line-height: 1.4;
          @include mobile { font-size: 1.1rem; }
          a { color: var(--secondary-color); transition: color 0.3s; &:hover { color: var(--primary-color); } }
        }
        .product-meta-prime {
          margin-top: auto; display: flex; justify-content: space-between; align-items: center;
          .price-box-prime {
            .currency-prime { font-size: 0.85rem; font-weight: 700; color: #64748b; margin-inline-end: 4px; }
            .amount-prime { font-size: 1.6rem; font-weight: 900; color: var(--secondary-color); letter-spacing: -0.5px; }
          }
          .add-to-cart-simple-prime {
            padding: 10px 18px; border-radius: 12px; background: #f1f5f9;
            color: var(--secondary-color); border: none; font-size: 0.85rem; font-weight: 700; cursor: pointer; transition: var(--transition);
            display: flex; align-items: center; gap: 8px;
            i { font-size: 0.9rem; color: var(--primary-color); }
            &:hover { background: var(--primary-color); color: white; i { color: white; } transform: scale(1.05); }
          }
        }
      }
    }

    /* Pagination Prime */
    .pagination-prime {
      display: flex; justify-content: center; align-items: center; gap: 15px;
      .nav-page-prime {
        width: 50px; height: 50px; border-radius: 15px; border: 1px solid rgba(0,0,0,0.05); 
        background: white; color: var(--secondary-color); cursor: pointer; transition: var(--transition);
        display: flex; align-items: center; justify-content: center;
        box-shadow: 0 4px 10px rgba(0,0,0,0.02);
        &:hover:not(:disabled) { background: var(--primary-color); color: white; border-color: var(--primary-color); transform: translateY(-3px); box-shadow: 0 10px 20px rgba(16, 185, 129, 0.2); }
        &:disabled { opacity: 0.3; cursor: not-allowed; }
      }
      .page-numbers-prime { display: flex; gap: 8px; }
      .num-page-prime {
        width: 44px; height: 44px; border-radius: 12px; border: none; 
        background: white; color: var(--secondary-color); font-weight: 700;
        cursor: pointer; transition: var(--transition); border: 1px solid rgba(0,0,0,0.03);
        &:hover:not(.active) { background: #f8fafc; color: var(--primary-color); border-color: rgba(16, 185, 129, 0.2); }
        &.active { background: var(--primary-color); color: white; box-shadow: 0 8px 25px rgba(16, 185, 129, 0.3); border-color: var(--primary-color); }
      }
    }

    /* No Results Prime */
    .no-results-prime {
      text-align: center; padding: 100px 40px; background: white; border-radius: 24px; box-shadow: var(--shadow- प्रीमियम);
      .no-results-icon-prime { font-size: 3.5rem; color: var(--primary-color); margin-bottom: 25px; opacity: 0.3; }
      h3 { font-size: 1.6rem; font-weight: 800; color: var(--secondary-color); margin-bottom: 25px; }
    }

    @include mobile {
      .products-page-prime { padding: 100px 0 60px; }
      .products-grid-prime {
        @include tablet { grid-template-columns: 1fr; gap: 50px; }
        @include mobile { grid-template-columns: 1fr; gap: 50px; }
      }
      .category-card-prime .category-image-box { height: 200px; }
      .pagination-prime { gap: 10px; .nav-page-prime { width: 40px; height: 40px; } .page-numbers-prime { display: none; } }
      .toolbar-prime { flex-direction: column; align-items: stretch; .search-filter-prime { max-width: 100%; } }
    }

  `]
})
export class ProductsComponent implements OnInit, OnDestroy {
  private langSub?: Subscription;
  products: ProductSummary[] = [];
  filteredProducts: ProductSummary[] = [];
  pagedProducts: ProductSummary[] = [];
  allCategories: Category[] = [];
  categories: Category[] = [];

  viewMode: 'categories' | 'products' = 'categories';
  selectedCategory: Category | null = null;

  searchTerm: string = '';
  sortBy: string = 'name';

  // Pagination
  currentPage = 1;
  pageSize = 20;
  totalPages = 0;

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private translate: TranslateService,
    private seoService: SeoService,
    private cartService: CartService,
    private favoritesService: FavoritesService,
    private authService: AuthService
  ) { }

  get currentLang(): string {
    return this.translate.currentLang || 'ar';
  }

  ngOnInit(): void {
    this.loadData();
    this.langSub = this.translate.onLangChange.subscribe(() => {
      this.filterCategories();
      if (this.viewMode === 'products') {
        this.filterProducts();
      }
    });
  }

  ngOnDestroy(): void {
    this.langSub?.unsubscribe();
  }

  loadData() {
    this.categoryService.getAll(CategoryType.Product).subscribe(cats => {
      this.allCategories = cats.filter(c => c.isActive);
      this.filterCategories();
    });

    // Load "all" for public view to support category counts & client-side filter
    // We can request a large number or stick to default and see.
    // Ideally we'd have search/filter on backend.
    this.productService.getAll(1, 1000).subscribe(result => {
      this.products = result.items;
      if (this.viewMode === 'products') this.filterProducts();
    });

    const user = this.authService.currentUserValue;
    if (user) {
      this.favoritesService.getFavorites(user.id).subscribe();
    }
  }

  filterCategories() {
    this.categories = this.allCategories.filter(c =>
      this.currentLang === 'ar' ? c.nameAr : c.nameEn
    );
  }

  selectCategory(category: Category) {
    this.selectedCategory = category;
    this.viewMode = 'products';
    this.currentPage = 1;
    this.filterProducts();
  }

  getProductCount(category: Category): number {
    return this.products.filter(p => p.categoryId === category.id).length;
  }

  filterProducts() {
    if (!this.selectedCategory) return;

    this.filteredProducts = this.products.filter(p => {
      const name = this.currentLang === 'ar' ? p.nameAr : p.nameEn;

      // Filter out products that don't have a name in the current language
      if (!name) return false;

      const matchesCategory = p.categoryId === this.selectedCategory?.id;
      const matchesSearch = name.toLowerCase().includes(this.searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    });

    if (this.sortBy === 'name') {
      this.filteredProducts.sort((a, b) => {
        const nameA = this.currentLang === 'ar' ? a.nameAr : a.nameEn;
        const nameB = this.currentLang === 'ar' ? b.nameAr : b.nameEn;
        return (nameA || '').localeCompare(nameB || '');
      });
    }

    this.totalPages = Math.ceil(this.filteredProducts.length / this.pageSize);
    this.updatePagedProducts();
  }

  updatePagedProducts() {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    this.pagedProducts = this.filteredProducts.slice(startIndex, startIndex + this.pageSize);
    window.scrollTo(0, 0);
  }

  onPageChange(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updatePagedProducts();
    }
  }

  getPages(): number[] {
    const pages = [];
    for (let i = 1; i <= this.totalPages; i++) {
      pages.push(i);
    }
    return pages;
  }

  resetFilters() {
    this.searchTerm = '';
    this.currentPage = 1;
    this.filterProducts();
  }

  slugify(text: string): string {
    return this.seoService.slugify(text);
  }

  getPlaceholderImage(category: Category): string {
    const name = (category.nameEn || '').toLowerCase();
    const nameAr = (category.nameAr || '').toLowerCase();

    if (name.includes('fruit') || nameAr.includes('فواكه')) return 'assets/images/hero-1.png';
    if (name.includes('vegetable') || nameAr.includes('خضروات')) return 'assets/images/hero-3.png';
    if (name.includes('fertilizer') || nameAr.includes('أسمدة') || nameAr.includes('اسمدة')) return 'assets/images/hero-2.png';
    if (name.includes('tool') || nameAr.includes('أدوات') || nameAr.includes('ادوات')) return 'assets/images/hero-2.png';
    if (name.includes('greenhouse') || nameAr.includes('محميات')) return 'assets/images/hero-3.png';
    if (name.includes('irrigation') || nameAr.includes('ري')) return 'assets/images/hero-1.png';
    if (name.includes('seedling') || nameAr.includes('شتلات')) return 'assets/images/hero-1.png';
    if (name.includes('pesticide') || nameAr.includes('مبيدات')) return 'assets/images/hero-3.png';

    return 'assets/images/hero-1.png';
  }

  getCategoryIcon(category: Category): string {
    const name = (category.nameEn || '').toLowerCase();
    const nameAr = (category.nameAr || '').toLowerCase();

    if (name.includes('fruit') || nameAr.includes('فواكه')) return 'fas fa-apple-alt';
    if (name.includes('vegetable') || nameAr.includes('خضروات')) return 'fas fa-carrot';
    if (name.includes('fertilizer') || nameAr.includes('أسمدة') || nameAr.includes('اسمدة')) return 'fas fa-vial';
    if (name.includes('tool') || nameAr.includes('أدوات') || nameAr.includes('ادوات')) return 'fas fa-tools';
    if (name.includes('greenhouse') || nameAr.includes('محميات')) return 'fas fa-leaf';
    if (name.includes('irrigation') || nameAr.includes('ري')) return 'fas fa-tint';
    if (name.includes('seedling') || nameAr.includes('شتلات')) return 'fas fa-seedling';
    if (name.includes('pesticide') || nameAr.includes('مبيدات')) return 'fas fa-bug';
    if (name.includes('equipment') || nameAr.includes('معدات')) return 'fas fa-tractor';

    return 'fas fa-seedling';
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

    this.cartService.addToCart(prod);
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

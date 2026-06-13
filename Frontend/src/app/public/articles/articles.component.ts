import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ArticleService } from '../../services/article.service';
import { Article, ArticleSummary } from '../../models';
import { FormsModule } from '@angular/forms';
import { CategoryService } from '../../services/category.service';
import { Category, CategoryType } from '../../models';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';
import { SeoService } from '../../core/services/seo.service';

@Component({
  selector: 'app-articles',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslateModule, FormsModule],
  template: `
  <div class="articles-page">
    <!-- Premium Hero Header -->
    <div class="articles-hero animate-fade-in">
      <div class="container">
        <div class="hero-content">
          <h1 class="display-title">{{ 'ARTICLES.TITLE' | translate }}</h1>
          <p class="lead-text">{{ 'ARTICLES.SUBTITLE' | translate }}</p>

          <div class="search-wrapper">
            <div class="search-bar-modern">
              <i class="fas fa-search"></i>
              <input type="text"
                     [(ngModel)]="searchQuery"
                     (input)="onSearchChange()"
                     [placeholder]="'PRODUCTS.SEARCH_PLACEHOLDER' | translate">
              <button *ngIf="searchQuery" (click)="clearSearch()" class="clear-btn">
                <i class="fas fa-times"></i>
              </button>
            </div>
          </div>

          <!-- Modern Category Chips -->
          <div class="category-tabs-container animate-fade-in" style="animation-delay: 0.2s">
            <div class="tabs-wrapper">
              <div class="tabs-scroll">
                <button class="chip-btn"
                        [class.active]="selectedCategoryId === null"
                        (click)="selectCategory(null)">
                  <span class="dot" *ngIf="selectedCategoryId === null"></span>
                  {{ 'PRODUCTS.ALL_CATEGORIES' | translate }}
                </button>
                <button *ngFor="let cat of categories"
                        class="chip-btn"
                        [class.active]="selectedCategoryId === cat.id"
                        (click)="selectCategory(cat.id)">
                  <span class="dot" *ngIf="selectedCategoryId === cat.id"></span>
                  {{ currentLang === 'ar' ? cat.nameAr : cat.nameEn }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="container main-content">
      <!-- Articles Grid - All articles with same design -->
      <div class="articles-grid">
        <ng-container *ngFor="let article of paginatedArticles; let i = index">
          <article class="article-modern-card animate-slide-up"
                   [style.animation-delay]="(i * 0.05) + 's'"
                   [routerLink]="['/articles', article.id, slugify(currentLang === 'ar' ? article.titleAr : article.titleEn)]">
            <div class="card-media">
              <img [src]="article.imageUrl || 'assets/images/placeholder-blog.jpg'" [alt]="currentLang === 'ar' ? article.titleAr : article.titleEn">
              <span class="category-pill">{{ currentLang === 'ar' ? article.categoryNameAr : article.categoryNameEn }}</span>
            </div>
            <div class="card-body">
              <div class="card-meta">
                <span class="author">{{ article.author }}</span>
                <span class="dot"></span>
                <span class="date">{{ article.publishedDate | date:'mediumDate' }}</span>
                <span class="dot"></span>
              </div>
              <h3 class="card-title">{{ currentLang === 'ar' ? article.titleAr : article.titleEn }}</h3>
              <p class="card-excerpt">
                {{ (currentLang === 'ar' ? article.summaryAr : article.summaryEn) || '' }}
              </p>
              <div class="card-footer">
                <span class="read-link">{{ 'ARTICLES.READ_ARTICLE' | translate }}</span>
                <i class="fas fa-arrow-right icon-flip"></i>
              </div>
            </div>
          </article>
        </ng-container>
      </div>

      <!-- Pagination -->
      <div class="pagination-modern" *ngIf="totalPages > 1">
        <button class="nav-btn" [disabled]="currentPage === 1" (click)="goToPage(currentPage - 1)">
          <i class="fas fa-chevron-left icon-flip"></i>
        </button>

        <div class="page-numbers">
          <button *ngFor="let page of getPageNumbers()"
                  class="num-btn"
                  [class.active]="page === currentPage"
                  (click)="goToPage(page)">
            {{ page }}
          </button>
        </div>

        <button class="nav-btn" [disabled]="currentPage === totalPages" (click)="goToPage(currentPage + 1)">
          <i class="fas fa-chevron-right icon-flip"></i>
        </button>
      </div>

      <!-- Empty State -->
      <div *ngIf="filteredArticles.length === 0" class="empty-state animate-fade-in">
        <div class="empty-icon">
          <i class="fas fa-feather-alt"></i>
        </div>
        <h3>{{ 'ARTICLES.NO_ARTICLES' | translate }}</h3>
        <p>{{ 'ARTICLES.SUBTITLE' | translate }}</p>
        <button *ngIf="searchQuery" (click)="clearSearch()" class="btn-reset">
          {{ 'PRODUCTS.CLEAR_SEARCH' | translate }}
        </button>
      </div>
    </div>
  </div>

`,
  styles: [`
@use 'abstracts' as *;
.articles-page {
  min-height: 100vh;
  background: #ffffff;
  padding-bottom: 100px;
}

/* Hero Header */
.articles-hero {
  padding: 120px 0 60px;
  background: linear-gradient(to bottom, #f8fafc, #ffffff);
  text-align: center;

  .hero-content {
    max-width: 800px;
    margin: 0 auto;
  }

  .tagline {
    display: inline-block;
    padding: 8px 20px;
    background: #f0fdf4;
    color: var(--primary-color);
    border-radius: 50px;
    font-size: 0.85rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 2px;
    margin-bottom: 25px;
  }

  .display-title {
    font-size: clamp(3rem, 8vw, 5rem);
    color: var(--primary-dark);
    font-weight: 900;
    line-height: 1;
    margin-bottom: 25px;
    letter-spacing: -3px;
  }

  .lead-text {
    font-size: 1.25rem;
    color: #64748b;
    line-height: 1.7;
    margin-bottom: 30px;
  }
}

/* Modern Search */
.search-wrapper {
  max-width: 600px;
  margin: 0 auto;
  .search-bar-modern {
    display: flex;
    align-items: center;
    background: white;
    padding: 10px 25px;
    border-radius: 100px;
    box-shadow: 0 20px 50px rgba(0,0,0,0.06);
    border: 1px solid #f1f5f9;
    transition: all 0.3s ease;

    i { color: #94a3b8; font-size: 1.2rem; }
    input {
      flex: 1;
      border: none;
      padding: 15px 20px;
      font-size: 1.1rem;
      outline: none;
      color: #1e293b;
      &::placeholder { color: #cbd5e1; }
    }
    .clear-btn {
      background: none; border: none; color: #94a3b8; cursor: pointer;
      &:hover { color: var(--primary-color); }
    }
    &:focus-within {
      border-color: var(--primary-color);
      box-shadow: 0 20px 50px rgba(77, 124, 15, 0.15);
      transform: translateY(-3px);
    }
  }
}

/* Modern Category Chips */
.category-tabs-container {
  margin-top: 25px;
  max-width: fit-content;
  position: relative;

  .tabs-wrapper {
    position: relative;
    padding: 4px;
    background: rgba(241, 245, 249, 0.5);
    border: 1px solid #f1f5f9;
    border-radius: 100px;
    backdrop-filter: blur(10px);

    &::after, &::before {
      content: '';
      position: absolute;
      top: 0;
      width: 40px;
      height: 100%;
      z-index: 2;
      pointer-events: none;
      transition: opacity 0.3s;
    }

    &::before {
      left: 0;
      background: linear-gradient(to right, rgba(248, 250, 252, 1), rgba(248, 250, 252, 0));
      opacity: 0;
      border-radius: 100px 0 0 100px;
    }

    &::after {
      right: 0;
      background: linear-gradient(to left, rgba(248, 250, 252, 1), rgba(248, 250, 252, 0));
      opacity: 0;
      border-radius: 0 100px 100px 0;
    }

    :host-context([dir="rtl"]) &::before { left: auto; right: 0; border-radius: 0 100px 100px 0; }
    :host-context([dir="rtl"]) &::after { right: auto; left: 0; border-radius: 100px 0 0 100px; }
  }

  .tabs-scroll {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    padding: 4px;
    -ms-overflow-style: none;
    scrollbar-width: none;
    &::-webkit-scrollbar { display: none; }
  }

  .chip-btn {
    padding: 10px 24px;
    background: transparent;
    border: none;
    border-radius: 100px;
    color: #64748b;
    font-weight: 700;
    font-size: 0.95rem;
    white-space: nowrap;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 8px;
    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);

    .dot {
      width: 6px;
      height: 6px;
      background: white;
      border-radius: 50%;
      box-shadow: 0 0 8px rgba(255,255,255,0.8);
      animation: scalePulse 2s infinite;
    }

    &:hover {
      color: var(--primary-color);
      background: rgba(255, 255, 255, 0.8);
    }

    &.active {
      background: var(--primary-color);
      color: white;
      box-shadow: 0 10px 25px rgba(var(--primary-color-rgb, 77, 124, 15), 0.3);
      transform: translateY(-2px);
    }
  }
}

@keyframes scalePulse {
  0% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.4); opacity: 0.7; }
  100% { transform: scale(1); opacity: 1; }
}

.main-content {
  margin-top: 20px;
}

/* Grid Cards - Unified Design */
.articles-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 24px;
}

.article-modern-card {
  display: flex;
  flex-direction: column;
  background: white;
  border-radius: 20px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(0,0,0,0.08);
  height: 100%;

  .card-media {
    position: relative;
    aspect-ratio: 16 / 10;
    overflow: hidden;
    background: #f1f5f9;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.5s ease;
    }

    .category-pill {
      position: absolute;
      top: 16px;
      right: 16px;
      background: white;
      padding: 6px 14px;
      border-radius: 50px;
      font-size: 0.7rem;
      font-weight: 700;
      color: var(--primary-color);
      text-transform: uppercase;
      letter-spacing: 0.5px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
  }

  .card-body {
    padding: 20px;
    display: flex;
    flex-direction: column;
    flex: 1;

    .card-meta {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 16px;
      font-size: 0.85rem;
      font-weight: 600;
      color: #94a3b8;
      flex-wrap: wrap;

      .dot {
        width: 3px;
        height: 3px;
        background: #cbd5e1;
        border-radius: 50%;
      }

      .author {
        color: var(--primary-dark);
      }

      .reading-time {
        display: flex;
        align-items: center;
        gap: 4px;
      }
    }

    .card-title {
      font-size: 1.5rem;
      color: var(--primary-dark);
      font-weight: 700;
      line-height: 1.3;
      margin-bottom: 14px;
      transition: color 0.3s;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .card-excerpt {
      font-size: 1rem;
      color: #64748b;
      line-height: 1.6;
      margin-bottom: 20px;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
      flex: 1;
    }

    .card-footer {
      display: flex;
      align-items: center;
      gap: 10px;
      color: var(--primary-color);
      font-weight: 700;
      text-transform: uppercase;
      font-size: 0.85rem;
      letter-spacing: 0.5px;
      margin-top: auto;

      i {
        font-size: 0.85rem;
        transition: transform 0.3s ease;
      }
    }
  }

  &:hover {
    transform: translateY(-8px);
    box-shadow: 0 12px 24px rgba(0,0,0,0.12);

    .card-media img {
      transform: scale(1.08);
    }

    .card-title {
      color: var(--primary-color);
    }

    .card-footer i {
      transform: translateX(6px);
    }

    :host-context(.rtl) .card-footer i {
      transform: translateX(-6px);
    }
  }
}

/* Pagination */
.pagination-modern {
  display: flex; align-items: center; justify-content: center; gap: 30px; margin-top: 50px;

  .nav-btn {
    width: 60px; height: 60px; border-radius: 50%; border: 1px solid #f1f5f9;
    background: white; color: var(--primary-dark); cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    transition: all 0.3s ease;
    &:hover:not(:disabled) { background: var(--primary-color); color: white; border-color: var(--primary-color); transform: scale(1.1); }
    &:disabled { opacity: 0.3; cursor: not-allowed; }
  }

  .page-numbers {
    display: flex; gap: 15px;
    .num-btn {
      width: 50px; height: 50px; border-radius: 15px; border: none;
      background: transparent; color: #94a3b8; font-weight: 800; cursor: pointer;
      transition: all 0.3s ease;
      &.active { background: #f0fdf4; color: var(--primary-color); font-size: 1.2rem; }
      &:hover:not(.active) { color: var(--primary-dark); background: #f8fafc; }
    }
  }
}

/* Empty State */
.empty-state {
  text-align: center; padding: 100px 0;
  .empty-icon {
    width: 100px; height: 100px; background: #f8fafc; border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    margin: 0 auto 30px; font-size: 3rem; color: #cbd5e1;
  }
  h3 { font-size: 2rem; color: var(--primary-dark); font-weight: 900; margin-bottom: 15px; }
  p { color: #94a3b8; font-size: 1.1rem; margin-bottom: 30px; }
  .btn-reset {
    padding: 12px 35px; background: var(--primary-color); color: white;
    border: none; border-radius: 50px; font-weight: 800; cursor: pointer;
    transition: all 0.3s ease;
    &:hover { transform: translateY(-3px); box-shadow: 0 10px 20px rgba(77, 124, 15, 0.2); }
  }
}

/* ===== RESPONSIVE DESIGN ===== */
@include tablet {
  .articles-grid {
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 30px;
  }
}

@include mobile {
  /* Hero spacing */
  .articles-hero {
    padding: 80px 0 40px;
  }

  /* Sticky category bar – refined mobile design */
  .category-tabs-container {
    position: sticky;
    top: 0;
    z-index: 20;
    width: 100%;
    max-width: 100%;
    margin-top: 30px;
    background: white;               /* prevents content bleed */
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.03);
  }

  .category-tabs-container .tabs-wrapper {
    background: white;
    border-radius: 0 0 20px 20px;
    border: none;
    border-bottom: 1px solid #f1f5f9;
    box-shadow: 0 4px 12px -4px rgba(0, 0, 0, 0.04);
    backdrop-filter: none;
    padding: 8px 0;
  }

  /* Stronger scroll fade indicators */
  .category-tabs-container .tabs-wrapper::before {
    left: 0;
    background: linear-gradient(to right, white 20%, rgba(255,255,255,0));
    opacity: 1;
    width: 50px;
  }

  .category-tabs-container .tabs-wrapper::after {
    right: 0;
    background: linear-gradient(to left, white 20%, rgba(255,255,255,0));
    opacity: 1;
    width: 50px;
  }

  :host-context([dir="rtl"]) .category-tabs-container .tabs-wrapper::before {
    left: auto;
    right: 0;
    background: linear-gradient(to left, white 20%, rgba(255,255,255,0));
  }

  :host-context([dir="rtl"]) .category-tabs-container .tabs-wrapper::after {
    right: auto;
    left: 0;
    background: linear-gradient(to right, white 20%, rgba(255,255,255,0));
  }

  .category-tabs-container .tabs-scroll {
    padding: 4px 20px;
    gap: 12px;
  }

  /* Enhanced chip buttons – larger touch area, better contrast */
  .category-tabs-container .chip-btn {
    padding: 12px 24px;
    font-size: 0.95rem;
    font-weight: 700;
    background: white;
    border: 1px solid #e2e8f0;
    border-radius: 40px;
    color: #1e293b;
    box-shadow: 0 2px 6px rgba(0,0,0,0.02);
    transition: all 0.25s ease;
  }

  .category-tabs-container .chip-btn:hover {
    background: #f8fafc;
    border-color: #cbd5e1;
  }

  .category-tabs-container .chip-btn.active {
    background: var(--primary-color);
    border-color: var(--primary-color);
    color: white;
    box-shadow: 0 10px 20px -6px rgba(var(--primary-color-rgb, 77,124,15), 0.4);
    transform: scale(1.02);
  }

  .category-tabs-container .chip-btn .dot {
    background: currentColor;
    box-shadow: 0 0 0 2px rgba(255,255,255,0.4);
  }

  /* Adjust hero title size */
  .articles-hero .display-title {
    font-size: 2rem;
    letter-spacing: -2px;
  }

  .articles-hero .lead-text {
    font-size: 1rem;
    padding: 0 16px;
  }

  /* Article card adjustments */
  .article-modern-card {
    .card-body {
      padding: 24px;
    }
    .card-title {
      font-size: 1.35rem;
    }
  }

  .articles-grid {
    grid-template-columns: 1fr;
    gap: 24px;
  }
}
  `]
})
export class ArticlesComponent implements OnInit, OnDestroy {
  private langSub?: Subscription;
  articles: ArticleSummary[] = [];
  filteredArticles: ArticleSummary[] = [];
  paginatedArticles: ArticleSummary[] = [];
  allCategories: Category[] = [];
  categories: Category[] = [];
  selectedCategoryId: number | null = null;

  searchQuery: string = '';
  currentPage: number = 1;
  pageSize: number = 24; // All articles with same design
  totalPages: number = 1;
  Math = Math;

  constructor(
    private articleService: ArticleService,
    private categoryService: CategoryService,
    private translate: TranslateService,
    private seoService: SeoService
  ) { }

  get currentLang(): string {
    return this.translate.currentLang || 'ar';
  }

  ngOnInit(): void {
    this.categoryService.getAll(CategoryType.Article).subscribe(cats => {
      this.allCategories = cats.filter(c => c.isActive);
      this.filterCategories();
    });
    this.loadArticles();

    this.langSub = this.translate.onLangChange.subscribe(() => {
      this.filterCategories();
      this.applyFilters();
    });
  }

  filterCategories() {
    this.categories = this.allCategories.filter(c =>
      this.translate.currentLang === 'ar' ? c.nameAr : c.nameEn
    );
  }

  ngOnDestroy(): void {
    this.langSub?.unsubscribe();
  }

  loadArticles(): void {
    this.articleService.getAll(this.selectedCategoryId || undefined).subscribe(data => {
      this.articles = data.filter(a => a.isActive).sort((a, b) =>
        new Date(b.publishedDate || '').getTime() - new Date(a.publishedDate || '').getTime()
      );
      this.applyFilters();
    });
  }

  selectCategory(categoryId: number | null): void {
    this.selectedCategoryId = categoryId;
    this.currentPage = 1;
    this.loadArticles();
  }

  onSearchChange(): void {
    this.currentPage = 1;
    this.applyFilters();
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.onSearchChange();
  }

  applyFilters(): void {
    if (!this.searchQuery) {
      this.filteredArticles = [...this.articles];
    } else {
      const query = this.searchQuery.toLowerCase();
      this.filteredArticles = this.articles.filter(a =>
        (a.titleAr.toLowerCase().includes(query) || a.titleEn.toLowerCase().includes(query)) ||
        (a.summaryAr?.toLowerCase().includes(query) || a.summaryEn?.toLowerCase().includes(query)) ||
        a.author.toLowerCase().includes(query)
      );
    }

    this.totalPages = Math.ceil(this.filteredArticles.length / this.pageSize);
    this.updatePaginatedArticles();
  }

  updatePaginatedArticles(): void {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    this.paginatedArticles = this.filteredArticles.slice(startIndex, startIndex + this.pageSize);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updatePaginatedArticles();
    }
  }

  getPageNumbers(): number[] {
    const pages = [];
    for (let i = 1; i <= this.totalPages; i++) {
      pages.push(i);
    }
    return pages;
  }

  // Calculate reading time based on content length
  calculateReadingTime(content: string): number {
    const wordsPerMinute = 200;
    const words = content.split(/\s+/).length;
    return Math.ceil(words / wordsPerMinute);
  }

  // Get excerpt from content
  getExcerpt(content: string, maxLength: number = 150): string {
    if (!content) return '';
    const text = content.replace(/<[^>]*>/g, ''); // Remove HTML tags
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  }

  slugify(text: string): string {
    return this.seoService.slugify(text);
  }
}

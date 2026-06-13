import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ArticleService } from '../../services/article.service';
import { Article, ArticleSummary } from '../../models';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { SeoService } from '../../core/services/seo.service';

@Component({
  selector: 'app-article-details',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslateModule],
  template: `
    <div class="article-details-page" *ngIf="article">
      <!-- Simple Header -->
      <div class="article-header">
        <div class="container">
          <div class="breadcrumb">
            <a routerLink="/articles">{{ 'ARTICLES.TITLE' | translate }}</a>
            <span class="separator">/</span>
            <span class="current">{{ currentLang === 'ar' ? article.titleAr : article.titleEn }}</span>
          </div>
        </div>
      </div>

      <!-- Article Content -->
      <div class="container article-container" style="padding-top: 70px;">
        <article class="article-content">
          <!-- Article Meta -->
          <div class="article-meta">
            <span class="category-badge">{{ currentLang === 'ar' ? article.categoryNameAr : article.categoryNameEn }}</span>
            <div class="meta-info">
              <span class="author"><i class="far fa-user"></i> {{ article.author }}</span>
              <span class="dot">•</span>
              <span class="date"><i class="far fa-calendar"></i> {{ article.publishedDate | date:'longDate' }}</span>
            </div>
          </div>

          <!-- Article Title -->
          <h1 class="article-title">{{ currentLang === 'ar' ? article.titleAr : article.titleEn }}</h1>

          <!-- Featured Image (Simple) -->
          <div class="featured-image" *ngIf="article.imageUrl">
            <img [src]="article.imageUrl" [alt]="currentLang === 'ar' ? article.titleAr : article.titleEn">
          </div>

          <!-- Article Body -->
          <div class="article-body" [innerHTML]="currentLang === 'ar' ? article.contentAr : article.contentEn"></div>

          <!-- Article Footer -->
          <div class="article-footer">
            <div class="share-section">
              <h4>{{ 'ARTICLES.SHARE_ARTICLE' | translate }}</h4>
              <div class="social-btns">
                <button class="social-btn fb" (click)="shareOnFacebook()" title="Facebook">
                  <i class="fab fa-facebook-f"></i>
                </button>
                <button class="social-btn tw" (click)="shareOnTwitter()" title="Twitter">
                  <i class="fab fa-twitter"></i>
                </button>
                <button class="social-btn ln" (click)="shareOnLinkedIn()" title="LinkedIn">
                  <i class="fab fa-linkedin-in"></i>
                </button>
                <button class="social-btn copy" (click)="copyLink()" [title]="linkCopied ? 'Link Copied!' : 'Copy Link'" [class.copied]="linkCopied">
                  <i class="fas" [class.fa-check]="linkCopied" [class.fa-link]="!linkCopied"></i>
                </button>
              </div>
            </div>
            <button class="btn-back" routerLink="/articles">
              <i class="fas fa-arrow-left icon-flip"></i>
              <span>{{ 'ARTICLES.BACK_TO_ARTICLES' | translate }}</span>
            </button>
          </div>
        </article>
      </div>

      <!-- Related Articles Section -->
      <section class="related-articles-section" *ngIf="relatedArticles.length > 0">
        <div class="container">
          <div class="section-header">
            <h2 class="related-title">{{ 'ARTICLES.RELATED_ARTICLES' | translate }}</h2>
            <div class="section-line"></div>
          </div>
          
          <div class="related-grid">
            <div *ngFor="let rel of relatedArticles" class="related-card" [routerLink]="['/articles', rel.id, slugify(currentLang === 'ar' ? rel.titleAr : rel.titleEn)]">
              <div class="card-media">
                <img [src]="rel.imageUrl || 'assets/images/placeholder.png'" [alt]="currentLang === 'ar' ? rel.titleAr : rel.titleEn">
                <div class="card-overlay">
                  <span class="read-more-badge">{{ 'ARTICLES.READ_MORE' | translate }} <i class="fas fa-arrow-right"></i></span>
                </div>
              </div>
              <div class="card-body">
                <span class="card-date">{{ rel.publishedDate | date:'mediumDate' }}</span>
                <h3 class="card-title">{{ currentLang === 'ar' ? rel.titleAr : rel.titleEn }}</h3>
                <p class="card-summary">{{ currentLang === 'ar' ? rel.summaryAr : rel.summaryEn }}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  `,
  styles: [`
    @use 'abstracts' as *;
    .article-details-page {
      min-height: 100vh;
      background: #f8fafc;
      padding-bottom: 0; /* Changed from 80px */
    }

    /* Simple Header */
    .article-header {
      background: white;
      padding: 120px 0 30px;
      border-bottom: 1px solid #e5e7eb;
      
      .breadcrumb {
        display: flex;
        align-items: center;
        gap: 12px;
        font-size: 0.95rem;
        color: #64748b;
        
        a {
          color: var(--primary-color);
          font-weight: 600;
          transition: color 0.3s;
          
          &:hover {
            color: var(--primary-dark);
          }
        }
        
        .separator {
          color: #cbd5e1;
        }
        
        .current {
          color: #1e293b;
          font-weight: 500;
          display: -webkit-box;
          -webkit-line-clamp: 1;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      }
    }

    /* Article Container */
    .article-container {
      max-width: 900px;
      margin: -60px auto 0;
      position: relative;
      z-index: 2;
    }

    .article-content {
      background: white;
      border-radius: 24px;
      padding: 60px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
      
      @include mobile {
        padding: 30px 20px;
        border-radius: 16px;
      }
    }

    /* Article Meta */
    .article-meta {
      margin-bottom: 30px;
      
      .category-badge {
        display: inline-block;
        background: #f0fdf4;
        color: var(--primary-color);
        padding: 6px 16px;
        border-radius: 50px;
        font-size: 0.8rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 1px;
        margin-bottom: 20px;
      }
      
      .meta-info {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
        font-size: 0.9rem;
        color: #64748b;
        
        span {
          display: flex;
          align-items: center;
          gap: 6px;
        }
        
        .author {
          color: var(--primary-dark);
          font-weight: 600;
        }
        
        .dot {
          color: #cbd5e1;
          font-size: 0.7rem;
        }
        
        i {
          font-size: 0.85rem;
        }
      }
    }

    /* Article Title */
    .article-title {
      font-size: clamp(2rem, 5vw, 3rem);
      color: var(--primary-dark);
      font-weight: 800;
      line-height: 1.2;
      margin-bottom: 40px;
      letter-spacing: -1px;
    }

    /* Featured Image - Simple Style */
    .featured-image {
      width: 100%;
      margin-bottom: 50px;
      border-radius: 16px;
      overflow: hidden;
      
      img {
        width: 100%;
        height: auto;
        display: block;
        object-fit: cover;
        max-height: 500px;
      }
    }

    /* Article Body */
    .article-body {
      font-size: 1.125rem;
      line-height: 1.8;
      color: #1e293b;
      
      ::ng-deep {
        h1, h2 {
          font-size: 2rem;
          margin: 50px 0 25px;
          color: var(--primary-dark);
          font-weight: 700;
          line-height: 1.3;
        }
        
        h3 {
          font-size: 1.5rem;
          margin: 40px 0 20px;
          color: var(--primary-dark);
          font-weight: 700;
        }
        
        h4 {
          font-size: 1.25rem;
          margin: 30px 0 15px;
          color: var(--primary-dark);
          font-weight: 600;
        }
        
        p {
          margin-bottom: 25px;
          line-height: 1.8;
        }
        
        ul, ol {
          margin: 25px 0;
          padding-left: 30px;
          
          li {
            margin-bottom: 12px;
            line-height: 1.7;
          }
        }
        
        img {
          max-width: 100%;
          height: auto;
          border-radius: 12px;
          margin: 40px 0;
          display: block;
        }
        
        blockquote {
          border-left: 4px solid var(--primary-color);
          padding: 20px 30px;
          margin: 40px 0;
          background: #f8fafc;
          border-radius: 8px;
          font-style: italic;
          color: #475569;
        }
        
        strong, b {
          color: var(--primary-dark);
          font-weight: 700;
        }
        
        a {
          color: var(--primary-color);
          text-decoration: none;
          border-bottom: 1px solid transparent;
          transition: border-color 0.3s;
          
          &:hover {
            border-bottom-color: var(--primary-color);
          }
        }
        
        code {
          background: #f1f5f9;
          padding: 3px 8px;
          border-radius: 4px;
          font-family: 'Courier New', monospace;
          font-size: 0.9em;
          color: #e11d48;
        }
        
        pre {
          background: #1e293b;
          color: #f8fafc;
          padding: 20px;
          border-radius: 8px;
          overflow-x: auto;
          margin: 30px 0;
          
          code {
            background: transparent;
            color: inherit;
            padding: 0;
          }
        }
      }
    }

    /* Article Footer */
    .article-footer {
      margin-top: 60px;
      padding-top: 40px;
      border-top: 2px solid #f1f5f9;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 30px;
      
      .share-section {
        h4 {
          margin-bottom: 15px;
          font-size: 0.85rem;
          text-transform: uppercase;
          color: #64748b;
          letter-spacing: 1px;
          font-weight: 700;
        }
        
        .social-btns {
          display: flex;
          gap: 12px;
          
          .social-btn {
            width: 44px;
            height: 44px;
            border-radius: 50%;
            border: 2px solid #e5e7eb;
            background: white;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.1rem;
            color: #64748b;
            transition: all 0.3s;
            
            &:hover {
              background: var(--primary-color);
              border-color: var(--primary-color);
              color: white;
              transform: translateY(-3px);
            }
            
            &.copied {
              background: #10b981;
              border-color: #10b981;
              color: white;
            }
          }
        }
      }
      
      .btn-back {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 12px 24px;
        background: white;
        border: 2px solid #e5e7eb;
        border-radius: 50px;
        color: var(--primary-dark);
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s;
        
        i {
          font-size: 0.9rem;
          transition: transform 0.3s;
        }
        
        &:hover {
          border-color: var(--primary-color);
          color: var(--primary-color);
          
          i {
            transform: translateX(-4px);
          }
        }
        
        :host-context([dir="rtl"]) &:hover i {
          transform: translateX(4px);
        }
      }
    }

    /* Related Articles Section */
    .related-articles-section {
      background: white;
      padding: 100px 0;
      border-top: 1px solid #e5e7eb;
      margin-top: 80px;

      .section-header {
        text-align: center;
        margin-bottom: 60px;
        
        .related-title {
          font-size: 2.25rem;
          color: var(--primary-dark);
          font-weight: 800;
          margin-bottom: 15px;
        }
        
        .section-line {
          width: 80px;
          height: 4px;
          background: var(--primary-color);
          margin: 0 auto;
          border-radius: 2px;
        }
      }
    }

    .related-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 30px;
      
      @include tablet {
        grid-template-columns: repeat(2, 1fr);
      }
      
      @include mobile {
        grid-template-columns: 1fr;
      }
    }

    .related-card {
      background: white;
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);
      border: 1px solid #f1f5f9;
      transition: all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);
      cursor: pointer;
      display: flex;
      flex-direction: column;

      &:hover {
        transform: translateY(-10px);
        box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
        border-color: var(--primary-color);

        .card-media img {
          transform: scale(1.1);
        }
        
        .card-overlay {
          opacity: 1;
        }
      }

      .card-media {
        height: 220px;
        position: relative;
        overflow: hidden;

        img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.6s;
        }

        .card-overlay {
          position: absolute;
          inset: 0;
          background: rgba(6, 78, 59, 0.4);
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transition: opacity 0.3s;
          
          .read-more-badge {
            background: white;
            color: var(--primary-dark);
            padding: 10px 20px;
            border-radius: 50px;
            font-weight: 700;
            font-size: 0.9rem;
            display: flex;
            align-items: center;
            gap: 8px;
          }
        }
      }

      .card-body {
        padding: 25px;
        flex: 1;
        display: flex;
        flex-direction: column;

        .card-date {
          font-size: 0.8rem;
          color: var(--primary-color);
          font-weight: 700;
          text-transform: uppercase;
          margin-bottom: 12px;
          display: block;
        }

        .card-title {
          font-size: 1.25rem;
          color: var(--primary-dark);
          font-weight: 700;
          margin-bottom: 12px;
          line-height: 1.4;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .card-summary {
          font-size: 0.95rem;
          color: #64748b;
          line-height: 1.6;
          margin-bottom: 0;
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      }
    }

    /* Responsive */
    @include mobile {
      .article-header {
        padding: 100px 0 20px;
      }
      
      .article-container {
        margin-top: -40px;
      }
      
      .article-title {
        font-size: 1.75rem;
      }
      
      .article-body {
        font-size: 1rem;
        
        ::ng-deep {
          h1, h2 { font-size: 1.5rem; }
          h3 { font-size: 1.25rem; }
        }
      }
      
      .article-footer {
        flex-direction: column;
        align-items: flex-start;
        
        .btn-back {
          width: 100%;
          justify-content: center;
        }
      }
      
      .related-articles-section {
        padding: 60px 0;
        
        .section-header {
          margin-bottom: 40px;
          .related-title { font-size: 1.75rem; }
        }
      }
    }
  `]
})
export class ArticleDetailsComponent implements OnInit {
  article: Article | null = null;
  relatedArticles: ArticleSummary[] = [];
  linkCopied: boolean = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private articleService: ArticleService,
    private seoService: SeoService,
    private translate: TranslateService
  ) { }

  get currentLang(): string {
    return this.translate.currentLang || 'ar';
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      const urlSlug = params.get('slug');
      if (id) {
        this.loadArticle(+id, urlSlug);
      }
    });
  }

  loadArticle(id: number, urlSlug: string | null): void {
    this.articleService.getById(id).subscribe(article => {
      this.article = article;

      // Update SEO tags
      const currentTitle = this.currentLang === 'ar' ? article.titleAr : article.titleEn;
      const currentContent = this.currentLang === 'ar' ? article.contentAr : article.contentEn;
      const currentSlug = this.slugify(currentTitle);

      // Validate slug and redirect if necessary
      if (urlSlug !== currentSlug) {
        this.router.navigate(['/articles']);
        return;
      }

      this.seoService.updateTags({
        title: currentTitle,
        description: currentContent ? currentContent.replace(/<[^>]*>/g, '').substring(0, 160) : '',
        image: article.imageUrl,
        type: 'article',
        keywords: `${currentTitle}, ${this.currentLang === 'ar' ? article.categoryNameAr : article.categoryNameEn}, مقالات زراعية, أخبار الزراعة, fasila store, متجر فسيلة`
      });

      // Load Related Articles
      if (article.categoryId) {
        this.articleService.getAll(article.categoryId).subscribe(articles => {
          this.relatedArticles = articles
            .filter(a => a.id !== article.id)
            .slice(0, 3);
        });
      }

      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  calculateReadingTime(content: string): number {
    if (!content) return 1;
    const wordsPerMinute = 200;
    const text = content.replace(/<[^>]*>/g, '');
    const words = text.split(/\s+/).length;
    return Math.max(1, Math.ceil(words / wordsPerMinute));
  }

  shareOnFacebook(): void {
    const url = encodeURIComponent(window.location.href);
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank', 'width=600,height=400');
  }

  shareOnTwitter(): void {
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent((this.currentLang === 'ar' ? this.article?.titleAr : this.article?.titleEn) || '');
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
}

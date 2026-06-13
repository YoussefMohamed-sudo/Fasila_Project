import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { NewsletterService } from '../../core/services/newsletter.service';
import { ProductService } from '../../core/services/product.service';
import { ProductSummary } from '../../models';
import { SeoService } from '../../core/services/seo.service';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslateModule, FormsModule],
  providers: [ProductService],
  template: `
    <!-- Floating Premium Newsletter CTA -->
    <div class="pre-footer-newsletter">
      <div class="container">
        <div class="newsletter-inner premium-cta">
          <div class="newsletter-txt">
            <h4>{{ 'FOOTER.NEWSLETTER_TITLE' | translate }}</h4>
            <p>{{ 'FOOTER.NEWSLETTER_DESC' | translate }}</p>
          </div>
          <div class="newsletter-form-box">
            <div class="input-grp" [class.invalid]="email && !isEmailValid(email)">
              <input type="email" 
                     [(ngModel)]="email" 
                     [placeholder]="'FOOTER.EMAIL_PLACEHOLDER' | translate" 
                     [disabled]="isSubmitting">
              <button (click)="subscribe()" [disabled]="isSubmitting || !email || !isEmailValid(email)">
                <i class="fas fa-paper-plane" *ngIf="!isSubmitting"></i>
                <i class="fas fa-spinner fa-spin" *ngIf="isSubmitting"></i>
                <span class="btn-txt">{{ isSubmitting ? ('FOOTER.SUBSCRIBING' | translate) : ('FOOTER.SUBSCRIBE' | translate) }}</span>
              </button>
            </div>
            <div class="msg-box">
              <span class="success" *ngIf="successMessage">{{ successMessage }}</span>
              <span class="error" *ngIf="errorMessage">{{ errorMessage }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <footer class="footer">
      <div class="container footer-content">
        <div class="footer-grid">
          <!-- Column 1: About -->
          <div class="footer-col about-col">
            <div class="footer-logo-box" href="/">
              <img src="assets/logo/logo.png" [alt]="'HOME.LOGO_ALT' | translate" class="footer-logo">
            </div>
            <p class="footer-desc">{{ 'FOOTER.ABOUT_DESC' | translate }}</p>
            <div class="social-links">
              <a href="https://facebook.com" target="_blank" class="social-btn" [attr.aria-label]="'SOCIAL.FACEBOOK' | translate">
                <i class="fab fa-facebook-f"></i>
              </a>
              <a href="https://instagram.com" target="_blank" class="social-btn" [attr.aria-label]="'SOCIAL.INSTAGRAM' | translate">
                <i class="fab fa-instagram"></i>
              </a>
            </div>
          </div>

          <!-- Column 2: Latest Products -->
          <div class="footer-col articles-col">
            <h4 class="footer-title">{{ 'HOME.NEW_ARRIVALS' | translate }}</h4>
            <div class="footer-articles">
              <div *ngFor="let product of latestProducts" 
                   class="footer-article-item"
                   [routerLink]="['/products', product.id, slugify(currentLang === 'ar' ? product.nameAr : product.nameEn)]">
                <div class="article-thumb">
                  <img [src]="product.imageUrl || 'assets/images/placeholder-product.jpg'" [alt]="currentLang === 'ar' ? product.nameAr : product.nameEn">
                </div>
                <div class="article-info">
                  <h5 class="article-title">{{ currentLang === 'ar' ? product.nameAr : product.nameEn }}</h5>
                  <span class="article-date">{{ product.price | currency:'EGP ':'symbol':'1.0-2' }}</span>
                </div>
              </div>
              <div *ngIf="latestProducts.length === 0" class="no-articles">
                {{ 'PRODUCTS.NO_PRODUCTS' | translate }}
              </div>
            </div>
          </div>

          <!-- Column 3: Quick Links -->
          <div class="footer-col links-col">
            <h4 class="footer-title">{{ 'FOOTER.QUICK_LINKS' | translate }}</h4>
            <ul class="footer-link-list">
              <li><a href="/"><i class="fas fa-angle-right"></i> {{ 'NAV.HOME' | translate }}</a></li>
              <!-- <li><a href="/articles"><i class="fas fa-angle-right"></i> {{ 'NAV.ARTICLES' | translate }}</a></li> -->
              <!-- <li><a href="/contact"><i class="fas fa-angle-right"></i> {{ 'NAV.CONTACT' | translate }}</a></li> -->
              <li><a href="/download-app"><i class="fas fa-angle-right"></i> {{ 'FOOTER.DOWNLOAD_APP' | translate }}</a></li>
              <li><a href="/terms-of-service"><i class="fas fa-angle-right"></i> {{ 'FOOTER.TERMS_OF_SERVICE' | translate }}</a></li>
              <li><a href="/privacy-policy"><i class="fas fa-angle-right"></i> {{ 'FOOTER.PRIVACY_POLICY' | translate }}</a></li>
            </ul>
          </div>

          <!-- Column 4: App Download -->
          <div class="footer-col download-col">
            <h4 class="footer-title">{{ 'FOOTER.DOWNLOAD_APP' | translate }}</h4>
            <p class="footer-desc-sm">{{ 'FOOTER.DOWNLOAD_APP_DESC' | translate }}</p>
            <div class="store-badges-footer">
              <a href="/download-app" class="badge-item">
                <img src="assets/images/App_Store.jpg" alt="App Store">
              </a>
              <a href="/download-app" class="badge-item">
                <img src="assets/images/Google_Play.jpg" alt="Google Play">
              </a>
            </div>
          </div>
        </div>
      </div>

      <div class="footer-bottom">
        <div class="container bottom-flex">
          <p class="copy-text">
            &copy; 2026 <span>{{ 'FOOTER.COMPANY_NAME' | translate }}</span>. {{ 'FOOTER.RIGHTS' | translate }}
          </p>
          <div class="payment-methods-box">
            <i class="fas fa-credit-card"></i>
            <span class="payment-label">{{ 'FOOTER.PAYMENT_METHODS' | translate }}</span>
            <div class="payment-icons">
               <div class="payment-icon-item" title="Paymob">
                 <img src="assets/images/paymobLogo.png" alt="Paymob">
               </div>
            </div>
          </div>
          <div class="dev-box">
            <span>{{ 'FOOTER.DEVELOPED_BY' | translate }}</span>
            <a href="#">NCTU Team</a>
          </div>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    @use 'abstracts' as *;
    .footer {
      background: #ffffff;
      color: var(--text-color);
      padding-top: 130px; /* Increased padding to allow overlap of the newsletter */
      font-family: 'Inter', sans-serif;
      position: relative;
      border-top: 1px solid var(--border-color);
      margin-top: 0;
    }

    .footer-grid {
      display: grid;
      grid-template-columns: 1.5fr 1.5fr 1fr 1.5fr;
      gap: 30px;
      margin-bottom: 80px;
    }

    .footer-title {
      color: var(--primary-dark);
      font-size: 1.3rem;
      font-weight: 800;
      margin-bottom: 35px;
      position: relative;
      padding-bottom: 12px;
      letter-spacing: 0.5px;
      
      &::after {
        content: '';
        position: absolute;
        bottom: 0;
        left: 0;
        width: 40px;
        height: 4px;
        background: var(--primary-color);
        border-radius: 10px;
      }
    }

    /* Column 1: About */
    .footer-logo-box {
      margin-bottom: 30px;
      cursor: pointer;
      .footer-logo {
        height: 70px;
        will-change: filter;
        transition: transform 0.3s;
      }
      &:hover .footer-logo { transform: scale(1.05); }
    }
    .footer-desc {
      font-size: 1.1rem;
      line-height: 1.8;
      margin-bottom: 30px;
      color: var(--text-light);
    }
    .social-links {
      display: flex;
      gap: 15px;
      .social-btn {
        width: 48px;
        height: 48px;
        background: #f1f5f9;
        border-radius: 14px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--text-color);
        transition: var(--transition);
        border: 1px solid transparent;
        &:hover {
          background: var(--primary-color);
          color: white;
          transform: translateY(-5px) rotate(8deg);
          box-shadow: 0 10px 20px rgba(250, 204, 21, 0.3);
          border-color: var(--secondary-color);
        }
      }
    }

    .footer-desc-sm {
      font-size: 0.95rem;
      color: var(--text-light);
      margin-bottom: 20px;
      line-height: 1.5;
    }

    .store-badges-footer {
      display: flex;
      flex-direction: column;
      gap: 12px;
      .badge-item {
        transition: transform 0.3s;
        &:hover { transform: translateX(5px); }
        img { height: 40px; border-radius: 8px; }
      }
    }

    /* Column 2: Articles */
    .footer-articles {
      display: flex;
      flex-direction: column;
      gap: 25px;
    }
    .footer-article-item {
      display: flex;
      gap: 18px;
      cursor: pointer;
      
      .article-thumb {
        width: 70px;
        height: 60px;
        border-radius: 12px;
        overflow: hidden;
        flex-shrink: 0;
        border: 1px solid var(--border-color);
        img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.5s ease; }
      }
      .article-info {
        .article-title {
          color: var(--text-color);
          font-size: 1.05rem;
          font-weight: 700;
          margin-bottom: 5px;
          line-height: 1.5;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          transition: color 0.3s ease;
        }
        .article-date {
          font-size: 0.85rem;
          color: var(--primary-color);
          font-weight: 700;
        }
      }
      &:hover {
        .article-title { color: var(--primary-color); }
        .article-thumb img { transform: scale(1.15); }
      }
    }

    /* Column 3: Links */
    .footer-link-list {
      list-style: none;
      padding: 0;
      li {
        margin-bottom: 15px;
        a {
          color: var(--text-color);
          font-size: 1.05rem;
          font-weight: 600;
          text-decoration: none;
          display: flex;
          align-items: center;
          gap: 10px;
          transition: all 0.3s ease;
          i { font-size: 0.9rem; color: var(--primary-color); opacity: 0.7; }
          &:hover { color: var(--primary-color); transform: translateX(8px); i { opacity: 1; transform: scale(1.2); } }
        }
      }
    }

    /* Column 4: Contact */
    .footer-contact-items {
      display: flex;
      flex-direction: column;
      gap: 25px;
    }
    .contact-box {
      display: flex;
      gap: 18px;
      i {
        font-size: 1.2rem;
        color: var(--primary-color);
        margin-top: 5px;
      }
      .contact-label {
        display: block;
        font-size: 0.8rem;
        text-transform: uppercase;
        color: var(--secondary-color);
        font-weight: 800;
        margin-bottom: 4px;
        letter-spacing: 1px;
        opacity: 0.8;
      }
      p {
        margin: 0;
        font-size: 1.05rem;
        font-weight: 600;
        color: var(--text-color);
        line-height: 1.6;
        a { color: inherit; text-decoration: none; transition: color 0.3s; &:hover { color: var(--primary-color); } }
      }
    }

    /* Pre-Footer Newsletter Overlap */
    .pre-footer-newsletter {
      position: relative;
      margin-bottom: -70px; /* Pulls the footer up to overlap this container */
      z-index: 10;
      padding: 0 15px;
      @media (max-width: 768px) {
        margin-bottom: -40px;
      }
    }
    .premium-cta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 30px;
      background: linear-gradient(135deg, var(--primary-dark) 0%, var(--primary-color) 100%);
      padding: 50px 60px;
      border-radius: 30px;
      box-shadow: 0 25px 50px -12px rgba(0, 103, 55, 0.4);
      border: 1px solid rgba(255, 255, 255, 0.1);
      
      @media (max-width: 992px) {
        flex-direction: column;
        text-align: center;
        padding: 40px 30px;
        gap: 20px;
      }
      
      @media (max-width: 576px) {
        padding: 30px 20px;
        border-radius: 20px;
      }
    }
    .newsletter-txt {
      h4 { 
        color: white; 
        margin-bottom: 12px; 
        font-size: 2.2rem; 
        font-weight: 900; 
        letter-spacing: -0.5px; 
        @media (max-width: 768px) { font-size: 1.6rem; }
      }
      p { 
        color: rgba(255, 255, 255, 0.85); 
        font-size: 1.15rem; 
        margin-bottom: 0; 
        line-height: 1.6; 
        @media (max-width: 768px) { font-size: 1rem; }
      }
    }
    .newsletter-form-box {
      flex: 1;
      max-width: 520px;
      width: 100%;
      .input-grp {
        display: flex;
        background: #fff;
        border: 3px solid transparent;
        box-shadow: var(--shadow-md);
        border-radius: 20px;
        transition: var(--transition);
        padding: 6px;
        &:focus-within { border-color: rgba(138, 196, 62, 0.5); box-shadow: 0 10px 25px rgba(0,0,0,0.2); }
        
        @media (max-width: 576px) {
          flex-direction: column;
          background: rgba(255, 255, 255, 0.08);
          border-radius: 18px;
          gap: 12px;
          padding: 12px;
          box-shadow: none;
          backdrop-filter: blur(5px);
        }
        
        input {
          flex: 1;
          background: transparent;
          border: none;
          padding: 16px 20px;
          color: var(--text-dark);
          outline: none;
          font-weight: 600;
          font-size: 1.05rem;
          border-radius: 14px;
          &::placeholder { color: var(--text-light); opacity: 0.8; font-weight: 500; }
          
          @media (max-width: 576px) {
            background: #fff;
            padding: 14px 18px;
            width: 100%;
            font-size: 0.95rem;
          }
        }
        button {
          background: var(--secondary-color);
          color: white;
          border: none;
          border-radius: 14px;
          padding: 0 35px;
          font-weight: 800;
          font-size: 1.05rem;
          cursor: pointer;
          transition: var(--transition);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          &:hover:not(:disabled) { 
            background: var(--secondary-dark); 
            transform: translateY(-2px); 
            box-shadow: 0 10px 20px rgba(194, 152, 106, 0.3);
          }
          &:disabled { opacity: 0.6; cursor: not-allowed; }
          .btn-txt { margin-top: 2px; }
          
          @media (max-width: 576px) {
            padding: 15px 0;
            width: 100%;
            font-size: 1rem;
          }
        }
      }
      .msg-box { margin-top: 15px; font-weight: 700; font-size: 0.95rem; text-shadow: 0 1px 2px rgba(0,0,0,0.2); }
      .success { color: var(--primary-light); }
      .error { color: #fca5a5; }
    }

    /* Bottom Bar */
    .footer-bottom {
      background: #f8fafc;
      padding: 30px 0;
      border-top: 1px solid var(--border-color);
    }
    .bottom-flex {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .copy-text {
      margin: 0;
      font-size: 1rem;
      color: var(--text-light);
      span { color: var(--primary-dark); font-weight: 700; }
    }
    .payment-methods-box {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
      justify-content: center;
      i { font-size: 1.5rem; color: var(--text-color); }
      .payment-label { font-size: 1.1rem; font-weight: 700; color: var(--text-light); text-transform: uppercase; letter-spacing: 0.5px; }
      .payment-icons {
        display: flex;
        gap: 15px;
        margin: 0px 50px;
        flex-wrap: wrap;
        justify-content: center;
        .payment-icon-item {
          width: 35px; height: 35px; border-radius: 6px;
          display: flex; align-items: center; justify-content: center; transition: 0.3s;
          img { height: 30px; width: auto; opacity: 0.6;  }
          &:hover { img { opacity: 1;  } }
        }
      }
    }

    .dev-box {
      font-size: 1rem;
      display: flex;
      gap: 8px;
      color: var(--text-light);
      a { color: var(--primary-color); text-decoration: none; font-weight: 800; border-bottom: 2px solid transparent; transition: all 0.3s; &:hover { color: var(--primary-dark); border-color: var(--primary-dark); } }
    }

    /* RTL Styles */
    :host-context([dir="rtl"]) {
      .footer-title::after { left: auto; right: 0; }
      .footer-link-list li a:hover { transform: translateX(-8px); }
      .footer-link-list li a i { transform: scaleX(-1); }
      .footer-article-item .article-title { line-height: 1.6; }
    }

    @include tablet {
      .footer-grid { grid-template-columns: 1fr 1fr; gap: 40px; }
    }
    @include mobile {
      .footer { padding-top: 60px; }
      .footer-grid { grid-template-columns: 1fr; gap: 40px; }
      .bottom-flex { flex-direction: column; gap: 15px; text-align: center; }
    }
  `]
})
export class FooterComponent implements OnInit {
  latestProducts: ProductSummary[] = [];
  email: string = '';
  isSubmitting = false;
  successMessage = '';
  errorMessage = '';

  constructor(
    private productService: ProductService,
    private newsletterService: NewsletterService,
    private translate: TranslateService,
    private seoService: SeoService
  ) { }

  ngOnInit(): void {
    this.loadLatestProducts();
  }

  get currentLang(): string {
    return this.translate.currentLang || 'ar';
  }

  loadLatestProducts(): void {
    this.productService.getLatest(3).subscribe({
      next: (products) => {
        this.latestProducts = products;
      },
      error: () => {
        this.latestProducts = [];
      }
    });
  }

  slugify(text: string): string {
    return this.seoService.slugify(text);
  }

  isEmailValid(email: string): boolean {
    const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return re.test(email);
  }

  subscribe(): void {
    if (!this.email || !this.isEmailValid(this.email)) return;

    this.isSubmitting = true;
    this.successMessage = '';
    this.errorMessage = '';

    const payload = {
      email: this.email,
      captchaToken: 'disabled'
    };

    this.newsletterService.subscribe(payload as any).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.successMessage = this.translate.instant('FOOTER.SUBSCRIBE_SUCCESS');
        this.email = '';
        setTimeout(() => this.successMessage = '', 5000);
      },
      error: (err) => {
        this.isSubmitting = false;
        this.errorMessage = err.error?.message || this.translate.instant('FOOTER.SUBSCRIBE_ERROR');
        setTimeout(() => this.errorMessage = '', 5000);
      }
    });
  }
}

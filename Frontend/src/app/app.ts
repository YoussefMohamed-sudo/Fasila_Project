import { Component, OnInit } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { filter } from 'rxjs/operators';
import { AnalyticsService } from './core/services/analytics.service';

import { HeaderComponent } from './shared/components/header.component';
import { FooterComponent } from './shared/components/footer.component';

import { TranslateService, LangChangeEvent, TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, FooterComponent, CommonModule, TranslateModule],
  template: `
    <div [class.rtl]="isRtl">
      <app-header *ngIf="!isAdminRoute"></app-header>
      <main>
        <router-outlet></router-outlet>
      </main>
      <app-footer *ngIf="!isAdminRoute"></app-footer>

      <!-- Floating WhatsApp Button -->
      <a href="https://wa.me/+201022356064" 
         target="_blank" 
         class="whatsapp-float animate-reveal" 
         *ngIf="!isAdminRoute"
         [attr.aria-label]="'COMMON.WHATSAPP' | translate">
        <i class="fab fa-whatsapp"></i>
        <span class="pulse-ring"></span>
      </a>
    </div>
  `,
  styles: [`
    main {
      min-height: calc(100vh - 400px);
    }
    .rtl {
      direction: rtl;
    }

    /* WhatsApp Floating Button */
    .whatsapp-float {
      position: fixed;
      width: 65px;
      height: 65px;
      bottom: 40px;
      left: 40px;
      background: #25d366;
      color: white;
      border-radius: 50%;
      text-align: center;
      font-size: 35px;
      box-shadow: 0 10px 25px rgba(37, 211, 102, 0.3);
      z-index: 9999;
      display: flex;
      align-items: center;
      justify-content: center;
      text-decoration: none;
      transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      
      &:hover {
        transform: scale(1.1) rotate(5deg);
        background: #20ba5a;
        box-shadow: 0 15px 30px rgba(37, 211, 102, 0.4);
      }

      i {
        position: relative;
        z-index: 2;
      }

      .pulse-ring {
        position: absolute;
        top: 0; left: 0; width: 100%; height: 100%;
        background: #25d366;
        border-radius: 50%;
        z-index: 1;
        animation: whatsapp-pulse 2s infinite linear;
      }
    }

    [dir="rtl"] .whatsapp-float {
      right: auto;
      left: 40px;
    }

    @keyframes whatsapp-pulse {
      0% { transform: scale(1); opacity: 0.6; }
      100% { transform: scale(1.8); opacity: 0; }
    }

    @keyframes reveal {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @media (max-width: 768px) {
      .whatsapp-float {
        width: 55px;
        height: 55px;
        bottom: 25px;
        left: 25px;
        font-size: 28px;
      }
      [dir="rtl"] .whatsapp-float {
        right: auto;
        left: 25px;
      }
    }
  `]
})
export class App implements OnInit {
  title = 'متجر فسيلة || Fasila Store';
  isRtl = false;
  isAdminRoute = false;

  constructor(
    private translate: TranslateService,
    private router: Router,
    private analyticsService: AnalyticsService
  ) {
    this.translate.addLangs(['en', 'ar']);
    this.translate.setDefaultLang('ar');

    // Get saved language or detect from browser
    const savedLang = localStorage.getItem('language');
    const browserLang = this.translate.getBrowserLang();
    const lang = savedLang || (browserLang?.match(/en|ar/) ? browserLang : 'ar');

    this.translate.use(lang);
  }

  ngOnInit() {
    // Listen to language changes to update RTL and document attributes
    this.translate.onLangChange.subscribe((event: LangChangeEvent) => {
      this.updateLanguageState(event.lang);
    });

    // Initial state
    this.updateLanguageState(this.translate.currentLang || 'en');

    // Track Visits and Admin Route
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      // Check if current route is admin
      this.isAdminRoute = event.urlAfterRedirects.startsWith('/admin');

      // Track analytics
      this.analyticsService.trackVisit(event.urlAfterRedirects).subscribe();
    });

    // Set initial admin route state
    this.isAdminRoute = this.router.url.startsWith('/admin');
  }

  private updateLanguageState(lang: string) {
    this.isRtl = lang === 'ar';
    document.documentElement.dir = this.isRtl ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    localStorage.setItem('language', lang);
  }
}

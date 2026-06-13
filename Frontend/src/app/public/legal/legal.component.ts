import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-legal',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslateModule],
  template: `
    <div class="legal-page section-padding">
      <div class="container">
        <div class="legal-card animate-on-scroll active">
          <h1 class="legal-title">{{ (type === 'privacy' ? 'LEGAL.PRIVACY_TITLE' : 'LEGAL.TERMS_TITLE') | translate }}</h1>
          <p class="last-updated">{{ 'LEGAL.LAST_UPDATED' | translate }}</p>
          
          <div class="legal-content" [innerHTML]="(type === 'privacy' ? 'LEGAL.PRIVACY_CONTENT_HTML' : 'LEGAL.TERMS_CONTENT_HTML') | translate">
          </div>
          
          <div class="legal-footer">
            <a routerLink="/" class="btn-outline-v2">{{ 'NAV.HOME' | translate }}</a>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .legal-page {
      background: #f8fafc;
      min-height: 80vh;
      display: flex;
      align-items: center;
      padding-top: 120px;
      padding-bottom: 40px;
    }
    .legal-card {
      background: white;
      padding: 60px;
      border-radius: 30px;
      box-shadow: 0 10px 40px rgba(0,0,0,0.05);
      max-width: 900px;
      margin: 0 auto;
    }
    .legal-title {
      font-size: 3rem;
      color: #064e3b;
      margin-bottom: 10px;
    }
    .last-updated {
      color: #84cc16;
      font-weight: 700;
      margin-bottom: 40px;
      font-size: 0.9rem;
      text-transform: uppercase;
    }
    .legal-content {
      line-height: 1.8;
      color: #475569;
      ::ng-deep h3 {
        color: #064e3b;
        margin: 30px 0 15px;
        font-size: 1.5rem;
      }
      ::ng-deep p {
        margin-bottom: 20px;
      }
    }
    .legal-footer {
      margin-top: 50px;
      padding-top: 30px;
      border-top: 1px solid #e2e8f0;
    }
    .btn-outline-v2 {
      display: inline-block;
      padding: 12px 30px;
      border: 2px solid #84cc16;
      color: #84cc16;
      border-radius: 50px;
      font-weight: 800;
      transition: all 0.3s;
      &:hover {
        background: #84cc16;
        color: white;
      }
    }
    @media (max-width: 768px) {
      .legal-page { padding-top: 100px; padding-bottom: 20px; }
      .legal-card { padding: 30px 20px; border-radius: 20px; }
      .legal-title { font-size: 2rem; }
    }
  `]
})
export class LegalComponent implements OnInit {
  type: 'terms' | 'privacy' = 'terms';

  constructor(private route: ActivatedRoute) { }

  ngOnInit() {
    this.route.url.subscribe(url => {
      this.type = url[0].path === 'privacy-policy' ? 'privacy' : 'terms';
    });
  }
}

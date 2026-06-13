import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { RouterModule } from '@angular/router';
import { QrCodeComponent } from './barcode/qr-code';

@Component({
  selector: 'app-download',
  standalone: true,
  imports: [CommonModule, TranslateModule, RouterModule, QrCodeComponent],
  template: `
    <div class="download-page">
      <!-- Hero Section -->
      <section class="download-hero py-50">
        <div class="container">
          <div class="download-grid">
            <div class="download-content animate-fade-in">
              <span class="trust-badge">{{ 'DOWNLOAD.TRUST_BADGE' | translate }}</span>
              <h1 class="title">{{ 'DOWNLOAD.TITLE' | translate }}</h1>
              <p class="subtitle">{{ 'DOWNLOAD.SUBTITLE' | translate }}</p>
              
              <div class="store-badges">
                <a href="#" class="badge-link">
                  <img src="assets/images/App_Store.jpg" style="border-radius: 8px;" [alt]="'DOWNLOAD.IOS_TITLE' | translate">
                </a>
                <a href="#" class="badge-link">
                  <img src="assets/images/Google_Play.jpg" style="border-radius: 8px;" [alt]="'DOWNLOAD.ANDROID_TITLE' | translate">
                </a>
              </div>

              <div class="qr-download mt-40">
                <qr-code [value]="'https://www.transfernow.net/en/cld?utm_source=20260314U5imAfha&utm_medium=UembN7Te'" [size]="250" [showLogo]="true"></qr-code>
                <div class="qr-text">
                  <p class="scan-title">{{ 'DOWNLOAD.SCAN_TO_DOWNLOAD' | translate }}</p>
                  <p class="scan-desc">{{ 'DOWNLOAD.QR_DESC' | translate }}</p>
                </div>
              </div>
            </div>
            
            <div class="download-visual animate-slide-up">
              <!-- Premium CSS Phone Mockup -->
              <div class="iphone-mockup">
                <div class="iphone-bezel">
                  <div class="iphone-screen">
                    <img src="assets/images/phone.png" alt="App Screen" class="app-screen-img">
                    <div class="app-overlay">
                       <div class="app-header">
                         <div class="status-bar">
                           <span>9:41</span>
                           <div class="icons"> <i class="fas fa-wifi"></i> <i class="fas fa-battery-full"></i></div>
                         </div>
                       </div>
                    </div>
                  </div>
                  <div class="iphone-notion"></div>
                  <div class="iphone-button"></div>
                </div>
                <!-- Floating UI Elements -->
                <div class="floating-element card-1">
                   <i class="fas fa-shopping-basket"></i>
                   <div class="info">
                     <strong>{{ 'NAV.PRODUCTS' | translate }}</strong>
                     <span>+2,500 Items</span>
                   </div>
                </div>
                <div class="floating-element card-2">
                   <div class="stars"><i class="fas fa-star"></i> 4.9</div>
                   <span>User Rating</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Features Section -->
      <section class="download-features py-80 bg-white">
        <div class="container">
           <div class="section-header-centered">
             <h2 class="title-prime">{{ 'DOWNLOAD.FEATURES_TITLE' | translate }}</h2>
             <div class="header-line-prime"></div>
           </div>
           
           <div class="features-grid">
              <div class="feature-card">
                 <div class="icon-box"><i class="fas fa-bolt"></i></div>
                 <h3>{{ 'DOWNLOAD.FEATURE_1' | translate }}</h3>
                 <p>Experience lightning fast browsing and seamless transitions optimized for mobile devices.</p>
              </div>
              <div class="feature-card">
                 <div class="icon-box"><i class="fas fa-bell"></i></div>
                 <h3>{{ 'DOWNLOAD.FEATURE_2' | translate }}</h3>
                 <p>Be the first to know about seasonal offers, exclusive coupons, and agricultural tips.</p>
              </div>
              <div class="feature-card">
                 <div class="icon-box"><i class="fas fa-map-marked-alt"></i></div>
                 <h3>{{ 'DOWNLOAD.FEATURE_3' | translate }}</h3>
                 <p>Real-time tracking for your orders from our warehouse directly to your farm gate.</p>
              </div>
              <div class="feature-card">
                 <div class="icon-box"><i class="fas fa-comments"></i></div>
                 <h3>{{ 'DOWNLOAD.FEATURE_4' | translate }}</h3>
                 <p>Direct access to our agricultural experts for consultations and technical support.</p>
              </div>
           </div>
        </div>
      </section>

      <!-- How it Works -->
      <section class="how-it-works py-80">
        <div class="container">
           <div class="section-header-centered">
             <h2 class="title-prime">{{ 'DOWNLOAD.HOW_IT_WORKS' | translate }}</h2>
           </div>

           <div class="steps-grid">
              <div class="step-item text-center">
                 <div class="step-num">1</div>
                 <h4>{{ 'DOWNLOAD.STEP_1' | translate }}</h4>
              </div>
              <div class="step-line"><img src="assets/images/step.png" style="width:100%; height: 60px;" alt=""></div>
              <div class="step-item text-center">
                 <div class="step-num">2</div>
                 <h4>{{ 'DOWNLOAD.STEP_2' | translate }}</h4>
              </div>
              <div class="step-line"><img src="assets/images/step.png" style="width:100%; height: 60px;" alt=""></div>
              <div class="step-item text-center">
                 <div class="step-num">3</div>
                 <h4>{{ 'DOWNLOAD.STEP_3' | translate }}</h4>
              </div>
           </div>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .download-page {
      background: #f1f5f9;
      color: var(--secondary-dark);
      overflow-x: hidden;
      padding-top: 100px;
    }

    .py-100 { padding: 100px 0; }
    .py-80 { padding: 80px 0; }

    .download-grid {
      display: grid;
      grid-template-columns: 1.2fr 1fr;
      gap: 100px;
      align-items: center;
      @media (max-width: 992px) {
        grid-template-columns: 1fr;
        text-align: center;
        gap: 60px;
      }
    }

    .trust-badge {
      display: inline-block;
      padding: 8px 20px;
      background: white;
      color: var(--primary-color);
      border-radius: 50px;
      font-weight: 800;
      font-size: 0.9rem;
      box-shadow: 0 4px 15px rgba(0,0,0,0.05);
      margin-bottom: 25px;
    }

    .title {
      font-size: clamp(2.5rem, 5vw, 4rem);
      font-weight: 900;
      color: #0f172a;
      line-height: 1.05;
      margin-bottom: 30px;
      letter-spacing: -1px;
    }

    .subtitle {
      font-size: 1.25rem;
      color: #475569;
      margin-bottom: 40px;
      line-height: 1.7;
    }

    .store-badges {
      display: flex;
      gap: 20px;
      @media (max-width: 992px) { justify-content: center; }
      .badge-link img { height: 55px; transition: 0.3s; &:hover { transform: translateY(-5px) scale(1.05); } }
    }

    .qr-download {
      display: flex;
      align-items: center;
      gap: 25px;
      padding: 20px;
      margin-top: 40px;
      background: rgba(255,255,255,0.6);
      border-radius: 24px;
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255,255,255,0.4);
      width: fit-content;
      @media (max-width: 992px) { margin: 40px auto; }
      
      .scan-title { font-weight: 800; color: #0f172a; margin: 0; font-size: 1.1rem; }
      .scan-desc { font-weight: 500; color: #64748b; margin: 4px 0 0; font-size: 0.9rem; }
    }

    /* iPhone Mockup Styling */
    .iphone-mockup {
      position: relative;
      width: 320px;
      margin: 0 auto;
      perspective: 1000px;

      .iphone-bezel {
        width: 100%;
        height: 640px;
        background: #1e293b;
        border-radius: 50px;
        padding: 12px;
        box-shadow: 0 50px 100px -20px rgba(0,0,0,0.3);
        position: relative;
        border: 4px solid #475569;
      }

      .iphone-screen {
        width: 100%;
        height: 100%;
        background: white;
        border-radius: 40px;
        overflow: hidden;
        position: relative;
        .app-screen-img { width: 100%; height: 100%; object-fit: cover; }
      }

      .iphone-notion {
        position: absolute;
        top: 12px;
        left: 50%;
        transform: translateX(-50%);
        width: 160px;
        height: 35px;
        background: #1e293b;
        border-bottom-left-radius: 20px;
        border-bottom-right-radius: 20px;
        display: flex;
        justify-content: center;
        align-items: center;
        &::after { content: ''; width: 60px; height: 6px; background: #334155; border-radius: 10px; }
      }

      .status-bar {
         position: absolute; top:0; left:0; width:100%; padding: 15px 25px;
         display: flex; justify-content: space-between; font-weight: 800; font-size: 0.8rem; color: #fff;
         z-index: 10; .icons { display: flex; gap: 8px; }
      }

      .floating-element {
        position: absolute; background: white; padding: 15px 20px; border-radius: 20px;
        box-shadow: 0 15px 30px rgba(0,0,0,0.1); display: flex; align-items: center; gap: 15px;
        z-index: 20; transition: 0.5s;
        &.card-1 {
           top: 20%; left: -60px;
           i { width: 45px; height: 45px; background: var(--primary-soft); color: var(--primary-color); border-radius: 12px; display: flex; align-items: center; justify-content: center; }
           .info strong { display: block; font-size: 1rem; color: #0f172a; }
           .info span { font-size: 0.8rem; color: #64748b; }
        }
        &.card-2 {
           bottom: 15%; right: -50px;
           .stars { color: #fbbf24; font-weight: 900; font-size: 1.1rem; }
           span { font-size: 0.85rem; font-weight: 700; color: #64748b; }
        }
        &:hover { transform: translateY(-10px) scale(1.05); }
      }
    }

    /* Features Grid */
    .features-grid {
       display: grid;
       grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
       gap: 30px;
       margin-top: 50px;
    }
    .feature-card {
       padding: 40px; background: #f8fafc; border-radius: 24px; border: 1px solid #f1f5f9;
       transition: 0.3s; &:hover { background: white; box-shadow: 0 20px 40px rgba(0,0,0,0.05); transform: translateY(-5px); }
       .icon-box { 
          width: 60px; height: 60px; background: var(--primary-soft); color: var(--primary-color);
          border-radius: 16px; display: flex; align-items: center; justify-content: center;
          font-size: 1.5rem; margin-bottom: 25px;
       }
       h3 { font-size: 1.3rem; margin-bottom: 15px; color: #0f172a; }
       p { color: #64748b; line-height: 1.6; font-size: 0.95rem; }
    }

    /* How it works Steps */
    .steps-grid {
       display: flex; align-items: center; justify-content: center; gap: 40px; margin-top: 60px;
       @media (max-width: 768px) { flex-direction: column; }
    }
    .step-item {
       flex: 1; max-width: 250px;
       .step-num { 
          width: 60px; height: 60px; background: var(--primary-color); color: white;
          border-radius: 50%; display: flex; align-items: center; justify-content: center;
          font-size: 1.5rem; font-weight: 900; margin: 0 auto 20px;
          box-shadow: 0 10px 20px rgba(16, 185, 129, 0.3);
       }
       h4 { font-size: 1.1rem; font-weight: 800; color: #0f172a; white-space: nowrap; }
    }
    .step-line { flex: 1; @media (max-width: 768px) { display: none; } }

    [dir="rtl"] {
      .iphone-mockup .floating-element.card-1 { left: auto; right: -60px; }
      .iphone-mockup .floating-element.card-2 { right: auto; left: -50px; }
    }

  `]
})
export class DownloadComponent { }

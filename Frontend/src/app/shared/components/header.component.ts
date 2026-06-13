import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { CartService } from '../../core/services/cart.service';
import { filter, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslateModule],
  template: `
    <div class="header-outer" [class.scrolled]="isScrolled">
      <header class="header-prime container">
        <div class="header-inner glass">
          <!-- Logo Section -->
          <div class="logo-box" routerLink="/" [attr.aria-label]="'NAV.HOME' | translate">
            <div class="logo-accent"></div>
            <img src="assets/logo/logo.png" [alt]="'HOME.LOGO_ALT' | translate" class="header-logo">
          </div>

          <!-- Navigation Links -->
          <nav class="nav-prime desktop-only" [attr.aria-label]="'NAV.MAIN_NAVIGATION' | translate">
            <ul class="nav-links">
              <li><a href="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">{{ 'NAV.HOME' | translate }}</a></li>
              <li><a href="/products" routerLinkActive="active">{{ 'NAV.PRODUCTS' | translate }}</a></li>
              <!-- <li><a href="/articles" routerLinkActive="active">{{ 'NAV.ARTICLES' | translate }}</a></li> -->
              <li><a href="/download-app" routerLinkActive="active">{{ 'NAV.DOWNLOAD' | translate }}</a></li>
            </ul>
          </nav>
          
          <!-- Actions Area -->
          <div class="header-actions-prime">
            <!-- Language Switcher (Desktop Only) -->
            <div class="lang-pill glass desktop-only">
              <button (click)="switchLang('en')" [class.active]="currentLang === 'en'">English</button>
              <button (click)="switchLang('ar')" [class.active]="currentLang === 'ar'">عربي</button>
            </div>

            <!-- Cart Action -->
            <div class="action-btn-wrapper">
              <a href="/cart" class="action-btn-prime cart-btn" [attr.aria-label]="'CART.TITLE' | translate">
                <i class="fas fa-shopping-basket"></i>
                <span class="badge-prime" *ngIf="cartCount > 0">{{ cartCount }}</span>
              </a>
            </div>

            <!-- User / Auth -->
            <div class="auth-box desktop-only">
              <ng-container *ngIf="!(authService.currentUser$ | async); else loggedIn">
                <a routerLink="/login" class="login-pill-prime">
                  <i class="fas fa-user-circle"></i>
                  <span>{{ 'NAV.LOGIN' | translate }}</span>
                </a>
              </ng-container>
              <ng-template #loggedIn>
                <div class="user-pill glass">
                  <div class="user-info" (click)="toggleUserMenu()">
                    <span class="user-initial">{{ (authService.currentUser$ | async)?.username?.charAt(0) || 'U' }}</span>
                  </div>
                  <div class="user-dropdown" [class.show]="isUserMenuOpen">
                    <div class="dropdown-header">
                      <p class="name">{{ (authService.currentUser$ | async)?.username }}</p>
                      <p class="role" *ngIf="authService.isAdmin()">{{ 'NAV.ADMIN' | translate }}</p>
                    </div>
                    <div class="dropdown-links">
                      <a href="/profile" (click)="toggleUserMenu()">
                        <i class="fas fa-user-circle"></i> {{ currentLang === 'ar' ? 'حسابي' : 'My Profile' }}
                      </a>
                      <a *ngIf="authService.isAdmin()" href="/admin" (click)="toggleUserMenu()">
                        <i class="fas fa-cog"></i> {{ 'NAV.ADMIN' | translate }}
                      </a>
                      <button (click)="logout(); toggleUserMenu()" class="logout-btn">
                        <i class="fas fa-sign-out-alt"></i> {{ 'NAV.LOGOUT' | translate }}
                      </button>
                    </div>
                  </div>
                </div>
              </ng-template>
            </div>

            <!-- Mobile Toggle -->
            <button class="mobile-prime-toggle" 
                    (click)="toggleMobileMenu()" 
                    [class.open]="isMobileMenuOpen"
                    [attr.aria-label]="'NAV.TOGGLE_MENU' | translate">
              <div class="hamburger">
                <span></span>
                <span></span>
              </div>
            </button>
          </div>
        </div>
      </header>

      <!-- Mobile Navigation Drawer -->
      <div class="mobile-nav-overlay" [class.show]="isMobileMenuOpen" (click)="closeMobileMenu()"></div>
      <div class="mobile-nav-content glass" [class.open]="isMobileMenuOpen">
        <div class="mobile-nav-header">
           <img src="assets/logo/logo.png" class="mobile-nav-logo">
           <button class="close-prime" (click)="closeMobileMenu()">&times;</button>
        </div>

        <!-- Sidebar Auth Section -->
        <div class="side-auth-section top" *ngIf="(authService.currentUser$ | async)">
           <div class="side-user-card" href="/profile" (click)="closeMobileMenu()">
             <div class="side-user-avatar">{{ (authService.currentUser$ | async)?.username?.charAt(0) }}</div>
             <div class="side-user-data">
               <p class="name">{{ (authService.currentUser$ | async)?.username }}</p>
               <p class="role">{{ (authService.isAdmin() ? 'NAV.ADMIN' : 'NAV.LOGGED_IN') | translate }}</p>
             </div>
             <i class="fas fa-chevron-left ms-auto" *ngIf="currentLang === 'ar'"></i>
             <i class="fas fa-chevron-right ms-auto" *ngIf="currentLang === 'en'"></i>
           </div>
           
           <div class="side-user-links">
             <a *ngIf="authService.isAdmin()" routerLink="/admin" (click)="closeMobileMenu()">
               <i class="fas fa-cog"></i> {{ 'NAV.ADMIN' | translate }}
             </a>
             <button (click)="logout(); closeMobileMenu()" class="btn-side-auth logout">
               <i class="fas fa-sign-out-alt"></i> {{ 'NAV.LOGOUT' | translate }}
             </button>
           </div>
        </div>

        <ul class="mobile-nav-list">
          <li><a href="/" (click)="closeMobileMenu()" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}"><span><i class="fas fa-home"></i> {{ 'NAV.HOME' | translate }}</span></a></li>
          <li><a href="/products" (click)="closeMobileMenu()" routerLinkActive="active"><span><i class="fas fa-seedling"></i> {{ 'NAV.PRODUCTS' | translate }}</span></a></li>
          <li><a href="/download-app" (click)="closeMobileMenu()" routerLinkActive="active"><span><i class="fas fa-download"></i> {{ 'NAV.DOWNLOAD' | translate }}</span></a></li>
          <ng-container *ngIf="!(authService.currentUser$ | async)">
              <button [routerLink]="'/login'" (click)="closeMobileMenu()" class="btn-side-auth-mini">
                <i class="fas fa-sign-in-alt"></i> {{ 'NAV.LOGIN' | translate }}
              </button>
          </ng-container>
        </ul>

        <div class="mobile-sidebar-extra">
          <div class="side-nav-header">{{ currentLang === 'ar' ? 'تفضيلات' : 'Preferences' }}</div>
          <div class="extra-actions-grid">
            <div class="side-lang-pill">
              <button (click)="switchLang('en')" [class.active]="currentLang === 'en'">English</button>
              <button (click)="switchLang('ar')" [class.active]="currentLang === 'ar'">عربي</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    @use 'abstracts' as *;
    .header-outer {
      position: fixed; top: 0; left: 0; width: 100%; z-index: 2000;
      padding: 20px 0; transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
      &.scrolled { padding: 10px 0; }
      @media (max-width: 768px) { padding: 10px 0; }
    }

    .header-prime {
      max-width: 1400px;
    }

    .header-inner {
      display: flex; align-items: center; justify-content: space-between;
      padding: 0 25px; border-radius: 20px;
      background: #ffffff;
      border: 1px solid var(--border-color);
      box-shadow: var(--shadow-sm);
      position: relative; height: 70px; transition: var(--transition);
      .scrolled & { height: 60px; box-shadow: var(--shadow-md); border-color: rgba(16, 185, 129, 0.2); }
      
      @media (max-width: 768px) {
        height: 60px; padding: 0 15px; border-radius: 12px;
      }
      /* تحسين للهواتف الصغيرة جداً */
      @media (max-width: 400px) {
        height: 55px;
        padding: 0 10px;
      }
    }

    /* Logo Section */
    .logo-box {
      display: flex; align-items: center; gap: 10px; cursor: pointer;
      .header-logo { height: 40px; width: auto; transition: transform 0.3s; 
        @media (max-width: 768px) { height: 32px; }
        /* تصغير إضافي للشاشات الصغيرة */
        @media (max-width: 400px) {
          height: 28px;
        }
      }
      &:hover .header-logo { transform: scale(1.02); }
    }

    /* Navigation */
    .nav-prime {
      @media (max-width: 992px) { display: none; }
      .nav-links {
        display: flex; gap: 35px;
        li a {
          font-size: 0.95rem; font-weight: 700; color: var(--text-color);
          position: relative; padding: 10px 0; transition: all 0.3s ease;
          &::after {
            content: ''; position: absolute; bottom: 0; left: 0; width: 0; height: 3px;
            background: var(--secondary-color); border-radius: 10px; transition: all 0.3s ease;
          }
          &:hover { color: var(--primary-color); }
          &.active { color: var(--primary-color); &::after { width: 100%; } }
        }
      }
    }

    /* Actions Area */
    .header-actions-prime {
      display: flex; align-items: center; gap: 15px;
      @media (max-width: 400px) {
        gap: 8px; /* تقليل الفجوة بين الأزرار */
      }
    }

    .lang-pill {
      display: flex; background: rgba(0,0,0,0.03); padding: 4px; border-radius: 30px;
      @media (max-width: 576px) { padding: 3px; }
      button {
        border: none; background: transparent; padding: 6px 15px; border-radius: 25px;
        font-size: 0.75rem; font-weight: 800; cursor: pointer; color: var(--text-light);
        transition: all 0.3s;
        &.active { background: white; color: var(--primary-color); box-shadow: 0 2px 10px rgba(0,0,0,0.05); }
        &:hover:not(.active) { color: var(--primary-color); }
        @media (max-width: 576px) { padding: 5px 10px; font-size: 0.7rem; }
        @media (max-width: 400px) {
          padding: 4px 8px;
          font-size: 0.65rem;
        }
      }
    }

    .action-btn-prime {
      width: 44px; height: 44px; border-radius: 12px; display: flex; align-items: center;
      justify-content: center; font-size: 1.1rem; color: var(--text-color);
      background: #f1f5f9; border: 1px solid transparent; transition: var(--transition);
      position: relative;
      &:hover { transform: translateY(-2px); background: #e2e8f0; color: var(--primary-color); }
      
      @media (max-width: 768px) { width: 40px; height: 40px; font-size: 1rem; }
      @media (max-width: 400px) {
        width: 36px;
        height: 36px;
        font-size: 0.9rem;
        border-radius: 10px;
      }

      .badge-prime {
        position: absolute; top: -5px; right: -5px; width: 20px; height: 20px;
        background: var(--secondary-color); color: var(--primary-dark);
        border-radius: 50%; font-size: 0.7rem; font-weight: 900;
        display: flex; align-items: center; justify-content: center;
        border: 2px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.1);
        @media (max-width: 768px) { width: 16px; height: 16px; font-size: 0.6rem; top: -3px; right: -3px; }
        @media (max-width: 400px) {
          width: 14px;
          height: 14px;
          font-size: 0.5rem;
          top: -2px;
          right: -2px;
        }
      }
    }

    .login-pill-prime {
      display: flex; align-items: center; gap: 10px; padding: 10px 20px;
      border-radius: 12px; background: var(--secondary-color);
      color: var(--primary-dark); font-weight: 700; font-size: 0.9rem; transition: var(--transition);
      box-shadow: var(--shadow-sm);
      i { font-size: 1rem; }
      &:hover {
        transform: translateY(-2px);
        box-shadow: var(--shadow-md);
        background: #afada3ff; /* secondary-light */
      }
      &:active { transform: translateY(0); }
    }

    /* User Pill */
    .user-pill {
      position: relative;
      .user-info {
        width: 48px; height: 48px; border-radius: 16px; background: var(--primary-color);
        display: flex; align-items: center; justify-content: center; color: white;
        font-weight: 800; cursor: pointer; transition: all 0.3s;
        &:hover { transform: translateY(-3px); box-shadow: 0 10px 20px rgba(16, 185, 129, 0.2); }
        @media (max-width: 400px) {
          width: 40px;
          height: 40px;
          border-radius: 12px;
        }
      }
      .user-dropdown {
        position: absolute; top: calc(100% + 15px); right: 0; width: 220px;
        background: white; border-radius: 24px; box-shadow: 0 20px 50px rgba(0,0,0,0.15);
        padding: 20px; opacity: 0; visibility: hidden; transform: translateY(10px);
        transition: all 0.3s ease; z-index: 100; border: 1px solid rgba(0,0,0,0.05);
        &.show { opacity: 1; visibility: visible; transform: translateY(0); }
        .dropdown-header { margin-bottom: 20px; padding-bottom: 15px; border-bottom: 1px solid #f1f5f9;
          .name { font-weight: 800; color: var(--text-color); font-size: 1rem; margin: 0; }
          .role { font-size: 0.75rem; font-weight: 700; color: var(--primary-color); text-transform: uppercase; margin: 5px 0 0; }
        }
        .dropdown-links {
          display: flex; flex-direction: column; gap: 8px;
          a, button {
            display: flex; align-items: center; gap: 12px; padding: 12px 15px;
            border-radius: 12px; font-size: 0.95rem; font-weight: 700; color: var(--text-color);
            transition: all 0.3s; background: transparent; border: none; width: 100%; text-align: left;
            i { font-size: 1.1rem; color: var(--primary-color); }
            &:hover { background: #f8fafc; color: var(--primary-color); }
          }
          .logout-btn { color: #ef4444; i { color: #ef4444; } &:hover { background: #fef2f2; } }
        }
        /* تحسين لعرض القائمة المنسدلة على الشاشات الصغيرة جداً (عند فتحها على الهاتف) */
        @media (max-width: 480px) {
          width: 200px;
          right: -10px;
          padding: 15px;
        }
      }
    }

    /* Mobile Toggle */
    .mobile-prime-toggle {
      width: 44px; height: 44px; border-radius: 10px; background: #f1f5f9;
      border: none; cursor: pointer; display: none; align-items: center; justify-content: center;
      transition: var(--transition);
      @include desktop { display: none; }
      @include mobile { display: flex; }
      
      @media (max-width: 400px) {
        width: 36px;
        height: 36px;
      }

      .hamburger {
        width: 20px; height: 14px; position: relative;
        span {
          position: absolute; left: 0; width: 100%; height: 2px;
          background: var(--text-color); border-radius: 10px; transition: var(--transition);
          &:nth-child(1) { top: 0; }
          &:nth-child(2) { bottom: 0; }
        }
      }
      &.open { background: var(--primary-color);
        .hamburger span { background: white;
          &:nth-child(1) { transform: translateY(6px) rotate(45deg); }
          &:nth-child(2) { transform: translateY(-6px) rotate(-45deg); }
        }
      }
    }

    /* Mobile Sidebar Extra (Lang & Auth) */
    .mobile-sidebar-extra {
      margin-top: 25px; padding-top: 25px; border-top: 1px dashed rgba(6, 78, 59, 0.1);
      display: flex; flex-direction: column; gap: 12px;
      @media (max-width: 400px) {
        margin-top: 20px;
        padding-top: 20px;
      }
    }

    .extra-actions-grid {
      display: flex; align-items: center; gap: 10px;
      @media (max-width: 400px) {
        gap: 6px;
      }
    }

    .side-lang-pill {
      display: flex; background: rgba(16, 185, 129, 0.05); padding: 4px; border-radius: 12px; flex: 1;
      button {
        flex: 1; border: none; background: transparent; padding: 10px; border-radius: 9px;
        font-size: 0.8rem; font-weight: 800; color: var(--text-light); transition: all 0.3s;
        &.active { background: white; color: var(--primary-color); box-shadow: 0 4px 10px rgba(0,0,0,0.05); }
        @media (max-width: 400px) {
          padding: 8px 5px;
          font-size: 0.75rem;
        }
      }
    }

    .btn-side-auth-mini {
      display: flex; align-items: center; justify-content: center; gap: 8px;
      padding: 12px 18px; border-radius: 12px; font-weight: 700; font-size: 0.85rem;
      border: none; cursor: pointer; transition: var(--transition);
      background: var(--primary-color); color: white;
      flex: 1.2; white-space: nowrap;
      &:hover { transform: translateY(-2px); background: var(--primary-dark); }
      @media (max-width: 400px) {
        padding: 10px 12px;
        font-size: 0.8rem;
        gap: 5px;
      }
    }

    .side-auth-section {
      &.top { margin-bottom: 20px; }
      .btn-side-auth {
        display: flex; align-items: center; justify-content: center; gap: 12px;
        width: 100%; padding: 16px; border-radius: 18px; font-weight: 900; font-size: 1.05rem;
        border: none; cursor: pointer; transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        position: relative; overflow: hidden;
        
        &.primary {
          background: linear-gradient(135deg, var(--primary-color), #34d399);
          color: white;
          box-shadow: 0 10px 25px rgba(16, 185, 129, 0.25);
          &::after {
            content: ''; position: absolute; top: -50%; left: -50%; width: 200%; height: 200%;
            background: rgba(255,255,255,0.1); transform: rotate(45deg); transition: 0.6s;
          }
          &:hover {
            transform: translateY(-4px);
            box-shadow: 0 15px 35px rgba(16, 185, 129, 0.35);
            &::after { left: 100%; }
          }
        }
        
        &.logout { background: #fef2f2; color: #ef4444; margin-top: 10px; &:hover { background: #fee2e2; transform: translateY(-2px); } }
      }
    }

    .side-nav-header { 
      font-size: 0.75rem; font-weight: 800; color: var(--text-light); 
      text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 5px; 
    }

    .side-user-links {
      display: flex; flex-direction: column; gap: 10px; margin-top: 15px;
      a {
        display: flex; align-items: center; gap: 12px; padding: 12px 15px;
        background: #f8fafc; border-radius: 12px; font-weight: 700; color: var(--primary-dark);
        i { color: var(--primary-color); }
      }
    }

    .side-user-card {
      display: flex; align-items: center; gap: 12px; background: #f8fafc;
      padding: 12px; border-radius: 16px; border: 1px solid #e2e8f0;
      margin-bottom: 5px; cursor: pointer; transition: var(--transition);
      &:hover { background: #f1f5f9; border-color: #cbd5e1; }
      .side-user-avatar {
        width: 40px; height: 40px; border-radius: 10px; background: var(--primary-color);
        color: white; display: flex; align-items: center; justify-content: center; font-weight: 700;
        font-size: 1rem;
        @media (max-width: 400px) {
          width: 36px;
          height: 36px;
          font-size: 0.9rem;
        }
      }
      .side-user-data {
        .name { font-weight: 700; color: var(--text-color); margin: 0; font-size: 0.9rem; }
        .role { font-size: 0.7rem; color: var(--text-light); font-weight: 600; margin: 0; text-transform: uppercase; letter-spacing: 0.5px; }
      }
    }

    /* Mobile Nav Overlay & Sidebar Drawer */
    .mobile-nav-overlay {
      position: fixed; top: 0; left: 0; width: 100%; height: 100vh;
      background: rgba(6, 78, 59, 0.4); backdrop-filter: blur(8px);
      z-index: 2100; visibility: hidden; opacity: 0; transition: all 0.4s ease;
      &.show { visibility: visible; opacity: 1; }
    }

    .mobile-nav-content {
      position: fixed; top: 0; left: -280px; width: 280px; height: 100vh;
      background: white; padding: 25px 20px; box-shadow: 10px 0 30px rgba(0, 0, 0, 0.05);
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      display: flex; flex-direction: column; z-index: 2200; overflow-y: auto;
      visibility: hidden;
      
      &.open { visibility: visible; transform: translateX(280px); }
      
      @include small-mobile { width: 100% !important; left: -100% !important; 
        &.open { transform: translateX(100%); }
      }
      
      @media (max-width: 400px) {
        padding: 20px 15px;
        /* Remove the conflicting fixed width here to respect small-mobile's 100% */
      }
    }

    .mobile-nav-header { 
      display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px;
      @media (max-width: 400px) {
        margin-bottom: 20px;
      }
      .mobile-nav-logo { 
        height: 35px; 
        @media (max-width: 400px) {
          height: 30px;
        }
      }
      .close-prime { 
        width: 44px; height: 44px; border-radius: 50%; background: #f1f5f9;
        display: flex; align-items: center; justify-content: center;
        font-size: 1.8rem; border: none; color: var(--text-color); cursor: pointer; transition: 0.3s;
        &:hover { background: #e2e8f0; transform: rotate(90deg); }
        @media (max-width: 400px) {
          width: 36px;
          height: 36px;
          font-size: 1.5rem;
        }
      }
    }

    .mobile-nav-list {
      display: flex; flex-direction: column; gap: 8px; margin-bottom: auto;
      @media (max-width: 400px) {
        gap: 5px;
      }
      li { opacity: 0; transform: translateY(10px); transition: all 0.4s ease; transition-delay: 0.1s; }
      .show + .mobile-nav-content & li { opacity: 1; transform: translateY(0); }
      
      li a {
        display: flex; align-items: center; justify-content: space-between; font-size: 0.95rem;
        font-weight: 600; color: var(--text-color); padding: 12px 15px;
        border-radius: 12px; transition: var(--transition);
        span { display: flex; align-items: center; gap: 12px; }
        i { color: var(--text-light); font-size: 1rem; }
        &::after { content: '\\f054'; font-family: 'Font Awesome 5 Free'; font-weight: 900; font-size: 0.7rem; opacity: 0.2; }
        &:hover { background: #f8fafc; color: var(--primary-color); i { color: var(--primary-color); } }
        &.active { background: #ecfdf5; color: var(--primary-color); i { color: var(--primary-color); } &::after { opacity: 0.5; } }
        @media (max-width: 400px) {
          padding: 10px 12px;
          font-size: 0.9rem;
        }
      }
    }

    .mobile-nav-footer {
      margin-top: 30px;
      .btn-block { padding: 15px; border-radius: 14px; font-weight: 900; font-size: 1rem; }
    }

    /* RTL Support */
    :host-context([dir="rtl"]) {
      .nav-prime .nav-links li a::after { left: auto; right: 0; }
      .user-pill .user-dropdown { right: auto; left: 0; .dropdown-links a, .dropdown-links button { text-align: right; } }
      
      .mobile-nav-content { 
        left: auto; right: -280px; box-shadow: -10px 0 30px rgba(0, 0, 0, 0.05); 
        &.open { transform: translateX(-280px); }
        @include small-mobile { right: -100% !important; &.open { transform: translateX(-100%); } }
      }
      .mobile-nav-list li a::after { content: '\\f053'; }
    }

    @media (max-width: #{$breakpoint-xl}) {
      .header-prime { padding: 0 15px; }
      .nav-prime .nav-links { gap: 20px; }
    }
  `]
})
export class HeaderComponent implements OnDestroy {
  isScrolled = false;
  isMobileMenuOpen = false;
  isUserMenuOpen = false;
  currentLang = 'en';
  cartCount = 0;

  constructor(public authService: AuthService, private translate: TranslateService, private cartService: CartService, private router: Router) {
    this.currentLang = this.translate.currentLang || 'en';

    this.cartService.cartItems$.subscribe(items => {
      this.cartCount = items.reduce((count, item) => count + item.quantity, 0);
    });

    this.translate.onLangChange.subscribe(event => {
      this.currentLang = event.lang;
    });

    // Close menu on navigation
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.closeMobileMenu();
    });

    window.addEventListener('scroll', () => {
      this.isScrolled = window.scrollY > 50;
    });
  }

  ngOnDestroy() {
    document.body.classList.remove('no-scroll');
  }

  switchLang(lang: string) {
    this.translate.use(lang);
  }

  openMobileMenu() {
    this.isMobileMenuOpen = true;
    document.body.classList.add('no-scroll');
  }

  closeMobileMenu() {
    this.isMobileMenuOpen = false;
    document.body.classList.remove('no-scroll');
  }

  toggleMobileMenu() {
    if (this.isMobileMenuOpen) {
      this.closeMobileMenu();
    } else {
      this.openMobileMenu();
    }
  }

  toggleUserMenu() {
    this.isUserMenuOpen = !this.isUserMenuOpen;
  }

  logout() {
    this.authService.logout();
  }
}

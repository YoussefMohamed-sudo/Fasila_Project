import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { FormsModule, NgForm } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslateModule, FormsModule],
  template: `
    <div class="auth-page-prime">
      <div class="auth-container-prime glass animate-fade-in">
        <div class="auth-header-prime">
          <div class="logo-prime" routerLink="/">
            <div class="logo-circle"></div>
            <img src="assets/logo/logo.png" alt="Faseela" class="auth-logo-img">
          </div>
          <h1 class="title-prime">{{ 'AUTH.REGISTER_TITLE' | translate }}</h1>
          <p class="subtitle-prime">{{ 'AUTH.REGISTER_SUBTITLE' | translate }}</p>
        </div>

        <form #registerForm="ngForm" (ngSubmit)="onSubmit(registerForm)" class="auth-form-prime">
          <!-- Username Field -->
          <div class="form-group-prime">
            <label>{{ 'AUTH.USERNAME' | translate }}</label>
            <div class="input-inner">
              <i class="fas fa-user icon"></i>
              <input type="text" name="username" ngModel required #username="ngModel" 
                [placeholder]="'AUTH.USERNAME_PLACEHOLDER' | translate"
                [class.is-invalid-prime]="username.invalid && registerForm.submitted">
            </div>
          </div>

          <!-- Email Field -->
          <div class="form-group-prime">
            <label>{{ 'AUTH.EMAIL' | translate }}</label>
            <div class="input-inner">
              <i class="fas fa-envelope icon"></i>
              <input type="email" name="email" ngModel required email #email="ngModel"
                [placeholder]="'AUTH.EMAIL_PLACEHOLDER' | translate"
                [class.is-invalid-prime]="email.invalid && registerForm.submitted">
            </div>
          </div>

          <!-- Password Field -->
          <div class="form-group-prime">
            <label>{{ 'AUTH.PASSWORD' | translate }}</label>
            <div class="input-inner">
              <i class="fas fa-lock icon"></i>
              <input type="password" name="password" ngModel required minlength="6" #password="ngModel"
                [placeholder]="'AUTH.PASSWORD_PLACEHOLDER' | translate"
                [class.is-invalid-prime]="password.invalid && registerForm.submitted">
            </div>
          </div>

          <!-- Error Alert -->
          <div class="alert-error-prime" *ngIf="error">
            <i class="fas fa-exclamation-circle"></i> {{ error }}
          </div>

          <!-- Submit Button -->
          <button type="submit" class="btn-auth-prime" [disabled]="loading">
            <span *ngIf="!loading">{{ 'AUTH.REGISTER_BTN' | translate }}</span>
            <span *ngIf="loading" class="spinner-auth"></span>
          </button>

          <!-- Footer Links -->
          <div class="auth-footer-prime">
            <p>
              {{ 'AUTH.ALREADY_HAVE_ACCOUNT' | translate }} 
              <a routerLink="/login">{{ 'AUTH.LOGIN_LINK' | translate }}</a>
            </p>
          </div>
        </form>
      </div>

      <!-- Background Decorations -->
      <div class="auth-bg-shapes">
        <div class="shape shape-1"></div>
        <div class="shape shape-2"></div>
      </div>
    </div>
  `,
  styles: [`
    @use 'abstracts' as *;
    .auth-page-prime {
      min-height: 100vh; display: flex; align-items: center; justify-content: center;
      background: radial-gradient(circle at 0% 0%, #f0fdf4 0%, #ffffff 100%);
      padding: 40px 20px; position: relative; overflow: hidden;
    }

    .auth-container-prime {
      width: 100%; max-width: 500px; padding: 60px 50px; border-radius: 40px;
      background: rgba(255, 255, 255, 0.7); backdrop-filter: blur(20px);
      border: 1px solid rgba(255, 255, 255, 0.5);
      box-shadow: 0 25px 50px rgba(0, 0, 0, 0.05);
      position: relative; z-index: 10;
      @include mobile { padding: 40px 25px; border-radius: 30px; }
      @include extra-small-mobile { padding: 30px 20px; border-radius: 20px; }
    }

    .auth-header-prime {
      text-align: center; margin-bottom: 45px;
      @include extra-small-mobile { margin-bottom: 30px; }
      .logo-prime {
        display: inline-flex; position: relative; margin-bottom: 30px; cursor: pointer;
        @include extra-small-mobile { margin-bottom: 20px; }
        .auth-logo-img { height: 60px; width: auto; position: relative; z-index: 2; @include extra-small-mobile { height: 50px; } }
        .logo-circle {
          position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
          width: 80px; height: 80px; background: var(--secondary-color);
          border-radius: 50%; opacity: 0.15; z-index: 1; animation: pulse 3s infinite;
        }
      }
      .title-prime { font-size: 2.2rem; font-weight: 900; color: var(--secondary-color); margin-bottom: 12px; @include extra-small-mobile { font-size: 1.8rem; } }
      .subtitle-prime { color: var(--text-light); font-weight: 500; font-size: 1rem; @include extra-small-mobile { font-size: 0.9rem; } }
    }

    .form-group-prime {
      margin-bottom: 25px;
      label { display: block; margin-bottom: 10px; font-weight: 800; font-size: 0.85rem; color: var(--primary-dark); text-transform: uppercase; letter-spacing: 1px; }
      .input-inner {
        position: relative;
        .icon { position: absolute; left: 20px; top: 50%; transform: translateY(-50%); color: var(--primary-color); font-size: 1.1rem; opacity: 0.6; transition: 0.3s; }
        input {
          width: 100%; padding: 15px 20px 15px 55px; border: 1.5px solid rgba(0,0,0,0.05);
          border-radius: 18px; background: rgba(255,255,255,0.8); font-size: 1rem; font-weight: 600;
          color: var(--secondary-color); transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          &::placeholder { color: #94a3b8; font-weight: 500; }
          &:focus { 
            outline: none; border-color: var(--primary-color); background: white; 
            box-shadow: 0 10px 25px rgba(16, 185, 129, 0.1);
          }
          &.is-invalid-prime { border-color: #ef4444; background: #fff5f5; }
        }
      }
    }

    .btn-auth-prime {
      width: 100%; padding: 18px; border-radius: 20px; border: none;
      background: var(--secondary-color); color: var(--primary-dark);
      font-size: 1.1rem; font-weight: 900; cursor: pointer; 
      transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      box-shadow: 0 10px 20px rgba(250, 204, 21, 0.2);
      margin-top: 10px;
      &:hover:not(:disabled) { transform: translateY(-3px); color: white; box-shadow: 0 15px 30px rgba(250, 204, 21, 0.3); background: #afada3ff; }
      &:active { transform: translateY(0); }
      &:disabled { opacity: 0.6; cursor: not-allowed; }
    }

    .auth-footer-prime {
      text-align: center; margin-top: 35px;
      p { color: var(--text-light); font-weight: 600; font-size: 0.95rem; }
      a { color: var(--primary-color); font-weight: 800; margin-inline-start: 5px; transition: 0.3s; &:hover { color: var(--primary-dark); } }
    }

    .alert-error-prime {
      background: #fef2f2; color: #dc2626; padding: 15px 20px; border-radius: 15px;
      margin-bottom: 25px; font-size: 0.9rem; font-weight: 700;
      border: 1px solid #fee2e2; display: flex; align-items: center; gap: 10px;
    }

    .auth-bg-shapes {
      position: absolute; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none;
      .shape { position: absolute; border-radius: 50%; filter: blur(80px); opacity: 0.4; }
      .shape-1 { width: 500px; height: 500px; background: var(--primary-color); top: -250px; right: -100px; }
      .shape-2 { width: 400px; height: 400px; background: var(--secondary-color); bottom: -200px; left: -100px; }
    }

    .spinner-auth {
      display: inline-block; width: 24px; height: 24px; border: 3px solid rgba(255,255,255,0.3);
      border-radius: 50%; border-top-color: var(--primary-dark); animation: spin 1s ease-in-out infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes pulse { 0% { transform: translate(-50%, -50%) scale(1); opacity: 0.15; } 50% { transform: translate(-50%, -50%) scale(1.1); opacity: 0.1; } 100% { transform: translate(-50%, -50%) scale(1); opacity: 0.15; } }

    :host-context([dir="rtl"]) {
      .form-group-prime .input-inner {
        .icon { left: auto; right: 20px; }
        input { padding: 15px 55px 15px 20px; }
      }
    }
  `]
})
export class RegisterComponent {
  loading = false;
  error = '';

  constructor(private authService: AuthService, private router: Router) { }

  onSubmit(form: NgForm) {
    if (form.invalid) return;

    this.loading = true;
    this.error = '';

    this.authService.register(form.value).subscribe({
      next: () => {
        this.router.navigate(['/verify-otp'], { queryParams: { email: form.value.email } });
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.message || 'Registration failed';
      }
    });
  }
}

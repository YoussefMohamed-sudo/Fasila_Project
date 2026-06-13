import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule, TranslateModule],
  template: `
    <div class="auth-page-prime">
      <div class="auth-container-prime glass animate-fade-in">
        <div class="auth-header-prime">
          <div class="logo-prime" routerLink="/">
            <div class="logo-circle"></div>
            <img src="assets/logo/logo.png" alt="Faseela" class="auth-logo-img">
          </div>
          <h1 class="title-prime">{{ 'AUTH.LOGIN_TITLE' | translate }}</h1>
          <p class="subtitle-prime">{{ 'AUTH.LOGIN_SUBTITLE' | translate }}</p>
        </div>

        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="auth-form-prime">
          <div class="form-group-prime">
            <label>{{ 'AUTH.EMAIL' | translate }}</label>
            <div class="input-inner">
              <i class="fas fa-envelope icon"></i>
              <input type="email" formControlName="email" [placeholder]="'AUTH.EMAIL_PLACEHOLDER' | translate">
            </div>
            <div class="error-prime" *ngIf="loginForm.get('email')?.touched && loginForm.get('email')?.invalid">
              <span *ngIf="loginForm.get('email')?.errors?.['required']">{{ 'AUTH.EMAIL_REQUIRED' | translate }}</span>
              <span *ngIf="loginForm.get('email')?.errors?.['email']">{{ 'AUTH.EMAIL_INVALID' | translate }}</span>
            </div>
          </div>

          <div class="form-group-prime">
            <label>{{ 'AUTH.PASSWORD' | translate }}</label>
            <div class="input-inner">
              <i class="fas fa-lock icon"></i>
              <input type="password" formControlName="password" [placeholder]="'AUTH.PASSWORD_PLACEHOLDER' | translate">
            </div>
            <div class="error-prime" *ngIf="loginForm.get('password')?.touched && loginForm.get('password')?.invalid">
              {{ 'AUTH.PASSWORD_REQUIRED' | translate }}
            </div>
          </div>

          <div class="auth-extra-prime">
            <label class="check-container">
              <input type="checkbox">
              <span class="checkmark"></span>
              {{ 'AUTH.REMEMBER_ME' | translate }}
            </label>
            <a routerLink="/forgot-password" class="forgot-link">
              {{ 'AUTH.FORGOT_PASSWORD' | translate }}
            </a>
          </div>

          <div class="alert-error-prime" *ngIf="errorMessage">
            <i class="fas fa-exclamation-circle"></i> {{ errorMessage }}
          </div>

          <button type="submit" class="btn-auth-prime" [disabled]="loginForm.invalid || loading">
            <span *ngIf="!loading">{{ 'AUTH.LOGIN_BTN' | translate }}</span>
            <span *ngIf="loading" class="spinner-auth"></span>
          </button>

          <div class="auth-footer-prime">
            <p>
              {{ 'AUTH.NO_ACCOUNT' | translate }}
              <a routerLink="/register">{{ 'AUTH.REGISTER_LINK' | translate }}</a>
            </p>
          </div>
        </form>
      </div>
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
      margin-bottom: 30px;
      label { display: block; margin-bottom: 12px; font-weight: 800; font-size: 0.85rem; color: var(--primary-dark); text-transform: uppercase; letter-spacing: 1px; }
      .input-inner {
        position: relative;
        .icon { position: absolute; left: 20px; top: 50%; transform: translateY(-50%); color: var(--primary-color); font-size: 1.1rem; opacity: 0.6; transition: 0.3s; }
        input {
          width: 100%; padding: 16px 20px 16px 55px; border: 1.5px solid rgba(0,0,0,0.05);
          border-radius: 18px; background: rgba(255,255,255,0.8); font-size: 1rem; font-weight: 600;
          color: var(--secondary-color); transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          &::placeholder { color: #94a3b8; font-weight: 500; }
          &:focus { 
            outline: none; border-color: var(--primary-color); background: white; 
            box-shadow: 0 10px 25px rgba(16, 185, 129, 0.1);
            & + .icon { opacity: 1; transform: translateY(-50%) scale(1.1); }
          }
        }
      }
      .error-prime { color: #ef4444; font-size: 0.8rem; font-weight: 700; margin-top: 8px; display: flex; align-items: center; gap: 5px; &::before { content: '●'; } }
    }

    .auth-extra-prime {
      display: flex; justify-content: space-between; align-items: center; margin-bottom: 40px;
      .check-container {
        display: block; position: relative; padding-left: 30px; cursor: pointer;
        font-size: 0.9rem; font-weight: 600; color: var(--text-light); user-select: none;
        input { position: absolute; opacity: 0; cursor: pointer; height: 0; width: 0; }
        .checkmark {
          position: absolute; top: 0; left: 0; height: 20px; width: 20px;
          background-color: #f1f5f9; border-radius: 6px; transition: 0.3s;
          &::after { content: ""; position: absolute; display: none; left: 7px; top: 3px; width: 6px; height: 11px; border: solid white; border-width: 0 2.5px 2.5px 0; transform: rotate(45deg); }
        }
        &:hover input ~ .checkmark { background-color: #e2e8f0; }
        input:checked ~ .checkmark { background-color: var(--primary-color); &::after { display: block; } }
      }
      .forgot-link { color: var(--primary-color); font-weight: 700; font-size: 0.9rem; transition: 0.3s; &:hover { color: var(--primary-dark); text-decoration: underline; } }
    }

    .btn-auth-prime {
      width: 100%; padding: 18px; border-radius: 20px; border: none;
      background: var(--secondary-color); color: var(--primary-dark);
      font-size: 1.1rem; font-weight: 900; cursor: pointer; 
      transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      box-shadow: 0 10px 20px rgba(250, 204, 21, 0.2);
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

    :host-context([dir="rtl"]) {
      .form-group-prime .input-inner {
        .icon { left: auto; right: 20px; }
        input { padding: 16px 55px 16px 20px; }
      }
      .auth-extra-prime .check-container { padding-left: 0; padding-right: 30px; .checkmark { left: auto; right: 0; } }
    }
  `]
})
export class LoginComponent {
  loginForm: FormGroup;
  loading = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private translate: TranslateService
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  onSubmit() {
    if (this.loginForm.valid) {
      this.loading = true;
      this.errorMessage = '';
      this.authService.login(this.loginForm.value).subscribe({
        next: (response) => {
          this.loading = false;
          if (response.user.role === 1) { // Admin
            this.router.navigate(['/admin']);
          } else {
            this.router.navigate(['/']);
          }
        },
        error: (err) => {
          this.loading = false;
          if (err.error?.code === 'EMAIL_NOT_VERIFIED') {
            this.router.navigate(['/verify-otp'], { queryParams: { email: this.loginForm.value.email } });
          } else if (err.status === 0) {
            this.errorMessage = this.translate.instant('AUTH.SERVER_ERROR');
          } else {
            this.errorMessage = err.error?.message || this.translate.instant('AUTH.LOGIN_FAILED');
          }
        }
      });
    }
  }
}

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { FormsModule, NgForm } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';

@Component({
    selector: 'app-verify-otp',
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
          <h1 class="title-prime">{{ 'AUTH.VERIFY_TITLE' | translate }}</h1>
          <p class="subtitle-prime">{{ 'AUTH.VERIFY_SUBTITLE' | translate }} <br><strong>{{ email }}</strong></p>
        </div>

        <form #otpForm="ngForm" (ngSubmit)="onSubmit(otpForm)" class="auth-form-prime">
          <div class="form-group-prime">
            <label>{{ 'AUTH.ENTER_OTP' | translate }}</label>
            <div class="input-inner">
              <i class="fas fa-envelope-open-text icon"></i>
              <input type="text" name="otp" ngModel required minlength="6" maxlength="6" #otp="ngModel"
                class="otp-input-prime"
                [placeholder]="'000000'"
                [class.is-invalid-prime]="otp.invalid && otpForm.submitted">
            </div>
          </div>

          <div class="alert-error-prime" *ngIf="error">
            <i class="fas fa-exclamation-circle"></i> {{ error }}
          </div>

          <button type="submit" class="btn-auth-prime" [disabled]="loading">
            <span *ngIf="!loading">{{ 'AUTH.VERIFY_BTN' | translate }}</span>
            <span *ngIf="loading" class="spinner-auth"></span>
          </button>

          <div class="auth-footer-prime">
            <button type="button" class="resend-btn" (click)="resendOtp()" [disabled]="resending">
              <i class="fas fa-redo-alt" [class.fa-spin]="resending"></i> {{ 'AUTH.RESEND_OTP' | translate }}
            </button>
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
      @media (max-width: 576px) { padding: 40px 25px; }
    }

    .auth-header-prime {
      text-align: center; margin-bottom: 40px;
      .logo-prime {
        display: inline-flex; position: relative; margin-bottom: 25px; cursor: pointer;
        .auth-logo-img { height: 60px; width: auto; position: relative; z-index: 2; }
        .logo-circle {
          position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
          width: 80px; height: 80px; background: var(--secondary-color);
          border-radius: 50%; opacity: 0.15; z-index: 1; animation: pulse 3s infinite;
        }
      }
      .title-prime { font-size: 2.1rem; font-weight: 900; color: var(--secondary-color); margin-bottom: 12px; }
      .subtitle-prime { color: var(--text-light); font-weight: 500; font-size: 0.95rem; line-height: 1.5; }
    }

    .form-group-prime {
      margin-bottom: 35px;
      label { display: block; margin-bottom: 10px; font-weight: 800; font-size: 0.85rem; color: var(--primary-dark); text-transform: uppercase; letter-spacing: 1px; }
      .input-inner {
        position: relative;
        .icon { position: absolute; left: 20px; top: 50%; transform: translateY(-50%); color: var(--primary-color); font-size: 1.1rem; opacity: 0.6; }
        input {
          width: 100%; padding: 15px 20px 15px 55px; border: 1.5px solid rgba(0,0,0,0.05);
          border-radius: 18px; background: rgba(255,255,255,0.8); font-size: 1rem; font-weight: 600;
          color: var(--secondary-color); transition: 0.3s;
          &:focus { outline: none; border-color: var(--primary-color); background: white; box-shadow: 0 10px 25px rgba(16, 185, 129, 0.1); }
          &.is-invalid-prime { border-color: #ef4444; }
          &.otp-input-prime { letter-spacing: 0.5rem; text-align: center; font-size: 1.4rem; padding-left: 20px; }
        }
      }
    }

    .btn-auth-prime {
      width: 100%; padding: 18px; border-radius: 20px; border: none;
      background: var(--secondary-color); color: var(--primary-dark);
      font-size: 1.1rem; font-weight: 900; cursor: pointer; transition: 0.3s;
      box-shadow: 0 10px 20px rgba(250, 204, 21, 0.2);
      &:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 15px 30px rgba(250, 204, 21, 0.3); }
      &:disabled { opacity: 0.6; }
    }

    .auth-footer-prime {
      text-align: center; margin-top: 30px;
      .resend-btn { background: none; border: none; color: var(--primary-color); font-weight: 800; font-size: 0.95rem; cursor: pointer; transition: 0.3s; display: inline-flex; align-items: center; gap: 8px; &:hover { color: var(--primary-dark); } &:disabled { opacity: 0.5; } }
    }

    .alert-error-prime { background: #fef2f2; color: #dc2626; padding: 15px; border-radius: 15px; margin-bottom: 20px; font-size: 0.9rem; font-weight: 700; border: 1px solid #fee2e2; }

    .auth-bg-shapes {
      position: absolute; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none;
      .shape { position: absolute; border-radius: 50%; filter: blur(80px); opacity: 0.4; }
      .shape-1 { width: 400px; height: 400px; background: var(--primary-color); top: -100px; right: -100px; }
      .shape-2 { width: 300px; height: 300px; background: var(--secondary-color); bottom: -100px; left: -100px; }
    }

    .spinner-auth { display: inline-block; width: 20px; height: 20px; border: 3px solid rgba(0,0,0,0.1); border-radius: 50%; border-top-color: var(--primary-dark); animation: spin 1s infinite linear; }
    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes pulse { 0%, 100% { scale: 1; opacity: 0.15; } 50% { scale: 1.1; opacity: 0.1; } }

    :host-context([dir="rtl"]) {
      .form-group-prime .input-inner { .icon { left: auto; right: 20px; } input { padding: 15px 55px 15px 20px; &.otp-input-prime { padding-right: 20px; } } }
    }
  `]
})
export class VerifyOtpComponent implements OnInit {
    email = '';
    loading = false;
    resending = false;
    error = '';

    constructor(
        private authService: AuthService,
        private router: Router,
        private route: ActivatedRoute
    ) { }

    ngOnInit() {
        this.route.queryParams.subscribe(params => {
            this.email = params['email'];
            if (!this.email) {
                this.router.navigate(['/login']);
            }
        });
    }

    onSubmit(form: NgForm) {
        if (form.invalid) return;

        this.loading = true;
        this.error = '';

        this.authService.verifyOtp({ email: this.email, otp: form.value.otp }).subscribe({
            next: () => {
                alert('Email verified successfully! You can now login.');
                this.router.navigate(['/login']);
            },
            error: (err) => {
                this.loading = false;
                this.error = err.error?.message || 'Verification failed';
            }
        });
    }

    resendOtp() {
        this.resending = true;
        this.authService.forgotPassword({ email: this.email }).subscribe({
            next: () => {
                this.resending = false;
                alert('A new OTP has been sent to your email.');
            },
            error: () => {
                this.resending = false;
                alert('Failed to resend OTP.');
            }
        });
    }
}

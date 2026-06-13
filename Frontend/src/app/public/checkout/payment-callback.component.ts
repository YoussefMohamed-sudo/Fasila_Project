import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule, Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { CartService } from '../../core/services/cart.service';

@Component({
    selector: 'app-payment-callback',
    standalone: true,
    imports: [CommonModule, RouterModule, TranslateModule],
    template: `
    <div class="callback-page py-5">
      <div class="container py-5 text-center">
        <div class="callback-card glass p-5 mx-auto animate-scale-in" style="max-width: 600px;">
          <div *ngIf="loading" class="py-5">
            <div class="spinner-border text-primary mb-4" role="status" style="width: 3rem; height: 3rem;"></div>
            <h2>{{ 'PAYMENT.VERIFYING' | translate }}</h2>
          </div>

          <div *ngIf="!loading && success" class="success-state py-4">
            <div class="icon-wrapper mb-4 text-success">
              <i class="fas fa-check-circle fa-5x"></i>
            </div>
            <h1 class="mb-3">{{ 'PAYMENT.SUCCESS_TITLE' | translate }}</h1>
            <p class="lead mb-5 text-muted">{{ 'PAYMENT.SUCCESS_MSG' | translate }}</p>
            <div class="d-grid gap-3 d-sm-flex justify-content-sm-center">
              <a routerLink="/products" class="btn btn-primary btn-lg px-5">{{ 'CART.CONTINUE_SHOPPING' | translate }}</a>
            </div>
          </div>

          <div *ngIf="!loading && !success" class="error-state py-4">
            <div class="icon-wrapper mb-4 text-danger">
              <i class="fas fa-times-circle fa-5x"></i>
            </div>
            <h1 class="mb-3">{{ 'PAYMENT.FAILED_TITLE' | translate }}</h1>
            <p class="lead mb-5 text-muted">{{ 'PAYMENT.FAILED_MSG' | translate }}</p>
            <div class="d-grid gap-3 d-sm-flex justify-content-sm-center">
              <a routerLink="/checkout" class="btn btn-primary btn-lg px-5">{{ 'PAYMENT.RETRY' | translate }}</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
    styles: [`
    .callback-page { min-height: 80vh; padding-top: 100px; background: #f8fafc; }
    .callback-card { border-radius: 30px; box-shadow: 0 20px 50px rgba(0,0,0,0.05); }
    .animate-scale-in { animation: scaleIn 0.5s cubic-bezier(0.16, 1, 0.3, 1); }
    @keyframes scaleIn { from { opacity: 0; transform: scale(0.9); } to { opacity: 1; transform: scale(1); } }
  `]
})
export class PaymentCallbackComponent implements OnInit {
    loading = true;
    success = false;

    constructor(
        private route: ActivatedRoute,
        private cartService: CartService,
        private router: Router
    ) { }

    ngOnInit(): void {
        this.route.queryParams.subscribe(params => {
            // Paymob returns 'success' as a string "true" or "false"
            this.success = params['success'] === 'true';
            this.loading = false;

            if (this.success) {
                this.cartService.clearCart();
            }
        });
    }
}

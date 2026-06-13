import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule, NgForm } from '@angular/forms';
import { CartService } from '../../core/services/cart.service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Order } from '../../models';
import { AuthService } from '../../core/services/auth.service';
import { ProfileService } from '../../core/services/profile.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslateModule, FormsModule],
  template: `
    <div class="checkout-page-v3" [class.rtl]="currentLang === 'ar'">
      <div class="container">
        <div class="checkout-wrapper-v3" *ngIf="!orderSuccess; else successState">
          
          <!-- Cinematic Stepper -->
          <div class="checkout-stepper-v3 animate-on-scroll">
            <div class="step-v3" [class.active]="currentStep >= 1" [class.completed]="currentStep > 1">
              <div class="step-circle-v3">
                <i class="fas fa-map-marker-alt" *ngIf="currentStep <= 1"></i>
                <i class="fas fa-check" *ngIf="currentStep > 1"></i>
              </div>
              <span class="step-label-v3" >{{ 'ORDER.ADDRESS' | translate }}</span>
            </div>
            <div class="step-line-v3"></div>
            <div class="step-v3" [class.active]="currentStep >= 2" [class.completed]="currentStep > 2">
              <div class="step-circle-v3">
                <i class="fas fa-credit-card" *ngIf="currentStep <= 2"></i>
                <i class="fas fa-check" *ngIf="currentStep > 2"></i>
              </div>
              <span class="step-label-v3">{{ 'ORDER.PAYMENT_METHOD' | translate }}</span>
            </div>
            <div class="step-line-v3"></div>
            <div class="step-v3" [class.active]="currentStep >= 3" [class.completed]="currentStep > 3">
              <div class="step-circle-v3">
                <i class="fas fa-file-invoice" *ngIf="currentStep <= 3"></i>
                <i class="fas fa-check" *ngIf="currentStep > 3"></i>
              </div>
              <span class="step-label-v3">{{ 'ORDER.ORDER_SUMMARY' | translate }}</span>
            </div>
          </div>

          <div class="checkout-grid-v3">
            <div class="main-column-v3">
              <div class="glass-card-v3">
                <form #orderForm="ngForm">
                  
                  <!-- Step 1: Address -->
                  <div [hidden]="currentStep !== 1" class="step-section-v3 animate-on-scroll">
                    <div class="section-badge-v3">01</div>
                    <h2 class="section-title-v3" style="margin-right:60px">{{ 'ORDER.ADDRESS' | translate }}</h2>
                    
                    <ng-container *ngIf="!currentUser">
                      <div class="form-grid-v3">
                        <div class="form-group-v3 full">
                          <label>{{ 'ORDER.CUSTOMER_NAME' | translate }}</label>
                          <div class="premium-input-v3">
                            <i class="far fa-user"></i>
                            <input type="text" name="Name" ngModel required #name="ngModel" [placeholder]="'ADMIN.FILL_DETAILS' | translate">
                          </div>
                        </div>
                        
                        <div class="form-group-v3">
                          <label>{{ 'ORDER.PHONE' | translate }}</label>
                          <div class="premium-input-v3">
                            <i class="fas fa-phone-alt"></i>
                            <input type="text" name="phone" placeholder="0123456789" ngModel required #phone="ngModel">
                          </div>
                        </div>

                        <div class="form-group-v3">
                          <label>{{ 'ORDER.EMAIL' | translate }}</label>
                          <div class="premium-input-v3">
                            <i class="far fa-envelope"></i>
                            <input type="email" name="email" ngModel required email #email="ngModel" placeholder="name@example.com">
                          </div>
                        </div>

                        <div class="form-group-v3">
                          <label>{{ 'ORDER.CITY' | translate }}</label>
                          <div class="premium-input-v3">
                            <i class="fas fa-city"></i>
                            <input type="text" name="city" placeholder="Cairo" ngModel required #city="ngModel">
                          </div>
                        </div>

                        <div class="form-group-v3">
                          <label>{{ 'ORDER.ADDRESS' | translate }}</label>
                          <div class="premium-input-v3">
                            <i class="fas fa-map-pin"></i>
                            <input type="text" name="address" placeholder="123 Main St" ngModel required #address="ngModel">
                          </div>
                        </div>
                      </div>
                    </ng-container>

                    <ng-container *ngIf="currentUser">
                       <div *ngIf="addresses.length > 0" class="addresses-selection">
                          <div class="address-card-v3" 
                               *ngFor="let addr of addresses" 
                               [class.selected]="selectedAddressId === addr.id"
                               (click)="selectedAddressId = addr.id">
                             <div class="addr-icon"><i class="fas fa-map-marker-alt"></i></div>
                             <div class="addr-details">
                               <strong>{{ addr.label }}</strong>
                               <p>{{ addr.city }} - {{ addr.address }}</p>
                             </div>
                             <i class="fas fa-check-circle check-icon" *ngIf="selectedAddressId === addr.id"></i>
                          </div>
                       </div>
                       <div *ngIf="addresses.length === 0" class="no-address-alert text-center">
                          <i class="fas fa-exclamation-triangle" style="font-size: 2.5rem; color: #f59e0b; margin-bottom: 15px; display: block;"></i>
                          <h4 style="color: #b45309; font-size: 1.2rem; font-weight:800; margin-bottom: 5px;">{{ 'PROFILE.NO_ADDRESSES' | translate }}</h4>
                          <p style="margin-bottom: 25px; color: #92400e;">يجب اضافة عنوان اولا لاستكمال الطلب</p>
                          <button type="button" class="btn-premium btn-premium-v3" routerLink="/profile" [queryParams]="{tab: 'addresses'}">
                            اضافة عنوان
                          </button>
                       </div>
                    </ng-container>

                    <div class="actions-footer-v3">
                      <button type="button" class="btn-premium-v3 btn-premium" (click)="nextStep()" 
                              [disabled]="(!currentUser && orderForm.invalid) || (currentUser && addresses.length === 0)">
                        {{ 'COMMON.CONTINUE' | translate }}
                        <i class="fas fa-arrow-right"></i>
                      </button>
                    </div>
                  </div>

                  <!-- Step 2: Payment -->
                  <div [hidden]="currentStep !== 2" class="step-section-v3 animate-on-scroll">
                    <div class="section-badge-v3">02</div>
                    <h2 class="section-title-v3" style="margin-right:60px">{{ 'ORDER.PAYMENT_METHOD' | translate }}</h2>
                    
                    <div class="payment-grid-v3">
                      <div class="payment-option-v3" [class.active]="paymentMethod === 'credit'" (click)="paymentMethod = 'credit'">
                        <div class="opt-icon-v3"><i class="fas fa-credit-card"></i></div>
                        <div class="opt-text-v3">
                          <span class="opt-title-v3">{{ 'ORDER.ONLINE' | translate }}</span>
                          <span class="opt-desc-v3">{{ 'ORDER.ONLINE' | translate }}</span>
                        </div>
                        <div class="opt-check-v3"><i class="fas fa-check-circle"></i></div>
                      </div>

                      <div class="payment-option-v3" [class.active]="paymentMethod === 'cash'" (click)="paymentMethod = 'cash'">
                        <div class="opt-icon-v3"><i class="fas fa-hand-holding-usd"></i></div>
                        <div class="opt-text-v3">
                          <span class="opt-title-v3">{{ 'ORDER.COD' | translate }}</span>
                          <span class="opt-desc-v3">{{ 'ORDER.COD_DESC' | translate }}</span>
                        </div>
                        <div class="opt-check-v3"><i class="fas fa-check-circle"></i></div>
                      </div>
                    </div>

                    <div class="actions-footer-v3 between">
                      <button type="button" class="btn-ghost-v3" (click)="prevStep()">
                        <i class="fas fa-chevron-left"></i>
                        {{ 'COMMON.BACK' | translate }}
                      </button>
                      <button type="button" class="btn-premium-v3 btn-premium" (click)="nextStep()">
                        {{ 'COMMON.CONTINUE' | translate }}
                        <i class="fas fa-arrow-right"></i>
                      </button>
                    </div>
                  </div>

                  <!-- Step 3: Review -->
                  <div [hidden]="currentStep !== 3" class="step-section-v3 animate-on-scroll">
                    <div class="section-badge-v3">03</div>
                    <h2 class="section-title-v3" style="margin-right:60px">{{ 'ORDER.ORDER_SUMMARY' | translate }}</h2>
                    
                    <div class="review-grid-v3">
                      <div class="review-item-v3">
                        <label>{{ 'ORDER.CUSTOMER_NAME' | translate }}</label>
                        <p *ngIf="!currentUser">{{ orderForm.value.Name }}</p>
                        <p *ngIf="currentUser">{{ currentUser.fullName || currentUser.username }}</p>
                      </div>
                      <div class="review-item-v3">
                        <label>{{ 'ORDER.PHONE' | translate }}</label>
                        <p *ngIf="!currentUser">{{ orderForm.value.phone }}</p>
                        <p *ngIf="currentUser">{{ currentUser.phone || ('PROFILE.NOT_PROVIDED' | translate) }}</p>
                      </div>
                      <div class="review-item-v3 full" *ngIf="!currentUser">
                        <label>{{ 'ORDER.ADDRESS' | translate }}</label>
                        <p>{{ orderForm.value.address }}, {{ orderForm.value.city }}</p>
                      </div>
                      <div class="review-item-v3 full" *ngIf="currentUser && getSelectedAddress()">
                        <label>{{ 'ORDER.ADDRESS' | translate }}</label>
                        <p>{{ getSelectedAddress()?.address }}, {{ getSelectedAddress()?.city }}</p>
                      </div>
                      <div class="review-item-v3">
                        <label>{{ 'ORDER.PAYMENT_METHOD' | translate }}</label>
                        <p class="tag-v3">{{ (paymentMethod === 'credit' ? 'ORDER.ONLINE' : 'ORDER.COD') | translate }}</p>
                      </div>
                    </div>

                    <div class="actions-footer-v3 between">
                      <button type="button" class="btn-ghost-v3" (click)="prevStep()">
                        <i class="fas fa-chevron-left"></i>
                        {{ 'COMMON.BACK' | translate }}
                      </button>
                      <button type="button" class="btn-premium-v3 btn-premium" (click)="submitOrder(orderForm)" [disabled]="submitting">
                        <span *ngIf="!submitting">
                          {{ (paymentMethod === 'credit' ? ('ORDER.PAY_NOW' | translate) : ('ORDER.SUBMIT' | translate)) }}
                          <i class="fas fa-check-circle"></i>
                        </span>
                        <div *ngIf="submitting" class="mini-spinner-v3"></div>
                      </button>
                    </div>
                  </div>

                </form>
              </div>
            </div>

            <aside class="sidebar-v3 animate-on-scroll">
              <div class="summary-card-v3 card-premium">
                <h3 class="side-title-v3">{{ 'ORDER.ORDER_SUMMARY' | translate }}</h3>
                <div class="side-items-v3 custom-scrollbar">
                  <div *ngFor="let item of cartItems" class="side-item-v3">
                    <div class="side-img-v3">
                      <img [src]="item.imageUrl || 'assets/images/placeholder-product.jpg'" class="img-cover">
                    </div>
                    <div class="side-info-v3">
                      <h5>{{ currentLang === 'ar' ? item.productNameAr : item.productNameEn }}</h5>
                      <span>{{ item.quantity }} × {{ item.price }} {{ 'PRODUCT_DETAILS.SR' | translate }}</span>
                    </div>
                  </div>
                </div>

                <div class="side-divider-v3"></div>
                
                <div class="side-rows-v3">
                  <div class="side-row-v3">
                    <span>{{ 'ORDER.SUBTOTAL' | translate }}</span>
                    <span>{{ totalAmount }} {{ 'PRODUCT_DETAILS.SR' | translate }}</span>
                  </div>
                  <div class="side-row-v3">
                    <span>{{ 'ORDER.SHIPPING' | translate }}</span>
                    <span class="free-v3">{{ 'ORDER.SHIPPING_FREE' | translate }}</span>
                  </div>
                  <div class="side-total-v3">
                    <span>{{ 'CART.TOTAL' | translate }}</span>
                    <span class="total-v3">{{ totalAmount }} {{ 'PRODUCT_DETAILS.SR' | translate }}</span>
                  </div>
                </div>

                <div class="secure-badge-v3">
                  <i class="fas fa-shield-alt"></i>
                  <span>{{ 'CHECKOUT.SAFE_SHOPPING' | translate }}</span>
                </div>
              </div>
            </aside>
          </div>
        </div>

        <ng-template #successState>
          <div class="success-screen-v3 animate-on-scroll">
            <div class="success-card-v3">
              <div class="success-icon-v3">
                <i class="fas fa-check"></i>
              </div>
              <h1>{{ 'CART.SUCCESS_TITLE' | translate }}</h1>
              <p>{{ 'CART.SUCCESS_MESSAGE' | translate }}</p>
              <div class="success-actions-v3">
                <button class="btn-premium btn-premium-v3" routerLink="/products">
                  {{ 'CART.CONTINUE_SHOPPING' | translate }}
                </button>
              </div>
            </div>
          </div>
        </ng-template>
      </div>
    </div>

  `,
  styles: [`
    @use 'abstracts' as *;
    :host {
      --primary-color: #059669; /* Emerald Green */
      --primary-dark: #047857;
      --primary-light: #34d399;
      --accent-color: #fbbf24; /* Amber */
      --text-color: #333;
      --text-light: #6b7280;
      --bg-color: #f9fafb;
      --border-color: #e5e7eb;

      --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
      --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
      --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
      --shadow-premium: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);

      --transition: all 0.3s ease-in-out;
    }

    .checkout-page-v3 {
      padding: 120px 0 80px;
      min-height: 100vh;
      background: #fafafa;
      font-family: 'Inter', sans-serif;
      &.rtl { direction: rtl; }
    }
    .header-spacer { height: 100px; }

    .checkout-wrapper-v3 { max-width: 1300px; margin: 0 auto; }

    /* Premium Stepper */
    .checkout-stepper-v3 {
      display: flex; align-items: center; justify-content: center; gap: 30px; margin-bottom: 60px;
      padding: 30px; background: white; border-radius: 40px; box-shadow: var(--shadow-sm);
    }
    .step-v3 {
      display: flex; flex-direction: column; align-items: center; gap: 12px; opacity: 0.3; transition: var(--transition);
      &.active { opacity: 1; .step-circle-v3 { background: var(--primary-color); color: white; transform: scale(1.1); } }
      &.completed { opacity: 1; .step-circle-v3 { background: #10b981; color: white; } .step-label-v3 { color: #10b981; } }
      .step-circle-v3 {
        width: 50px; height: 50px; border-radius: 18px; background: #f1f5f9; color: var(--text-light);
        display: flex; align-items: center; justify-content: center; font-size: 1.2rem; transition: var(--transition);
      }
      .step-label-v3 { font-weight: 800; font-size: 0.9rem; color: var(--primary-dark); text-transform: uppercase; letter-spacing: 1px; }
    }
    .step-line-v3 { flex: 0 0 60px; height: 3px; background: #f1f5f9; border-radius: 2px; }

    .checkout-grid-v3 { display: grid; grid-template-columns: 1fr 400px; gap: 60px; align-items: start; }
    
    .glass-card-v3 {
      background: rgba(255, 255, 255, 0.8); backdrop-filter: blur(10px);
      border-radius: 40px; padding: 50px; border: 1px solid #fff; box-shadow: var(--shadow-premium);
    }

    .step-section-v3 {
      position: relative;
      .section-badge-v3 {
        position: absolute; top: -10px; right: -10px; width: 60px; height: 60px;
        background: var(--bg-color); color: var(--primary-color); border-radius: 20px;
        display: flex; align-items: center; justify-content: center; font-size: 1.5rem; font-weight: 900;
        opacity: 0.5;
      }
      .section-title-v3 { font-size: 2.2rem; font-weight: 900; color: var(--primary-dark); margin-bottom: 40px; }
    }

    .form-grid-v3 { display: grid; grid-template-columns: 1fr 1fr; gap: 30px; }
    .form-group-v3 {
      &.full { grid-column: span 2; }
      label { display: block; font-weight: 800; color: var(--text-light); margin-bottom: 12px; font-size: 0.9rem; text-transform: uppercase; }
      .premium-input-v3 {
        position: relative;
        i { 
          position: absolute; left: 20px; top: 18px; color: var(--primary-light); font-size: 1.1rem; 
          [dir="rtl"] & { left: auto; right: 20px; }
        }
        input {
          width: 100%; padding: 18px 20px 18px 55px; background: #fff; border: 2px solid #f1f5f9;
          border-radius: 20px; font-size: 1.1rem; font-weight: 600; color: var(--primary-dark); transition: var(--transition);
          [dir="rtl"] & { padding: 18px 55px 18px 20px; }
          &::placeholder { color: #cbd5e1; }
          &:focus { outline: none; border-color: var(--primary-color); box-shadow: 0 10px 30px rgba(5,150,105,0.1); }
        }
      }
    }

    .payment-grid-v3 { display: flex; flex-direction: column; gap: 20px; }
    .payment-option-v3 {
      background: #f8fafc; border-radius: 24px; padding: 30px; display: flex; align-items: center; gap: 25px;
      cursor: pointer; border: 2px solid transparent; transition: var(--transition); position: relative;
      .opt-icon-v3 { font-size: 2rem; color: var(--text-light); }
      .opt-text-v3 {
        .opt-title-v3 { display: block; font-size: 1.3rem; font-weight: 800; color: var(--primary-dark); margin-bottom: 5px; }
        .opt-desc-v3 { color: var(--text-light); font-size: 1rem; }
      }
      .opt-check-v3 { 
        position: absolute; top: 25px; right: 25px; color: var(--primary-color); font-size: 1.5rem; opacity: 0; transform: scale(0.5); transition: 0.3s; 
        [dir="rtl"] & { right: auto; left: 25px; }
      }
      
      &.active {
        background: #fff; border-color: var(--primary-color); box-shadow: var(--shadow-sm);
        .opt-icon-v3 { color: var(--primary-color); }
        .opt-check-v3 { opacity: 1; transform: scale(1); }
      }
      &:hover:not(:disabled) { background: #fff; border-color: #e2e8f0; }
    }

    .review-grid-v3 {
      display: grid; grid-template-columns: 1fr 1fr; gap: 40px; background: #f8fafc; padding: 40px; border-radius: 30px;
      .review-item-v3 {
        &.full { grid-column: span 2; }
        label { color: var(--text-light); font-weight: 700; text-transform: uppercase; font-size: 0.85rem; margin-bottom: 8px; display: block; }
        p { margin: 0; font-size: 1.2rem; font-weight: 800; color: var(--primary-dark); }
        .tag-v3 { padding: 6px 20px; background: var(--primary-color); color: white; border-radius: 50px; font-size: 0.9rem; display: inline-block; }
      }
    }

    .actions-footer-v3 {
      margin-top: 50px; display: flex; justify-content: flex-end; gap: 20px;
      &.between { justify-content: space-between; }
      .btn-premium-v3 { padding: 20px 45px; border-radius: 20px; font-weight: 800; font-size: 1.15rem; }
      .btn-ghost-v3 { background: transparent; border: none; font-weight: 800; color: var(--text-light); cursor: pointer; display: flex; align-items: center; gap: 10px; transition: 0.3s; &:hover { color: var(--primary-color); } }
    }

    .sidebar-v3 {
      .summary-card-v3 { padding: 40px; border-radius: 40px; position: sticky; top: 120px; }
      .side-title-v3 { font-size: 1.4rem; font-weight: 900; color: var(--primary-dark); margin-bottom: 30px; }
      .side-items-v3 { max-height: 300px; overflow-y: auto; padding-right: 15px; }
      .side-item-v3 {
        display: flex; gap: 20px; margin-bottom: 25px;
        .side-img-v3 { width: 70px; height: 70px; border-radius: 16px; overflow: hidden; flex-shrink: 0; box-shadow: var(--shadow-sm); }
        .side-info-v3 {
          h5 { font-size: 0.95rem; font-weight: 800; color: var(--primary-dark); margin-bottom: 5px; }
          span { font-size: 0.85rem; color: var(--text-light); font-weight: 700; }
        }
      }
      .side-divider-v3 { height: 2px; background: #f1f5f9; margin: 30px 0; }
      .side-rows-v3 {
        .side-row-v3 { display: flex; justify-content: space-between; margin-bottom: 12px; font-weight: 700; color: var(--text-light); }
        .side-total-v3 {
          margin-top: 20px; padding-top: 25px; border-top: 1px dashed #e2e8f0;
          display: flex; justify-content: space-between; align-items: center;
          span { font-weight: 800; color: var(--text-light); text-transform: uppercase; font-size: 0.9rem; }
          .total-v3 { font-size: 2rem; font-weight: 900; color: var(--primary-color); }
        }
      }
      .secure-badge-v3 {
        margin-top: 35px; padding: 15px; background: #f0fdf4; border-radius: 16px;
        display: flex; align-items: center; justify-content: center; gap: 12px;
        color: #10b981; font-weight: 700; font-size: 0.9rem;
      }
    }

    .success-screen-v3 {
      padding: 100px 0; text-align: center;
      .success-card-v3 {
        max-width: 700px; margin: 0 auto; background: white; padding: 80px 40px; border-radius: 50px;
        box-shadow: var(--shadow-premium);
        .success-icon-v3 {
          width: 120px; height: 120px; background: #f0fdf4; color: #10b981; border-radius: 40px;
          display: flex; align-items: center; justify-content: center; font-size: 4rem; margin: 0 auto 40px;
        }
        h1 { font-size: 3rem; font-weight: 900; color: var(--primary-dark); margin-bottom: 20px; }
        p { font-size: 1.3rem; color: var(--text-light); line-height: 1.7; margin-bottom: 50px; }
      }
    }

    .address-card-v3 {
      display: flex; align-items: center; gap: 15px; padding: 20px; border: 2px solid #e2e8f0; border-radius: 16px; margin-bottom: 15px; cursor: pointer; transition: 0.3s;
      position: relative; background: #fff;
    }
    .address-card-v3.selected {
      border-color: var(--primary-color); background: #f0fdf4;
    }
    .address-card-v3 .addr-icon { font-size: 1.5rem; color: var(--primary-color); }
    .address-card-v3 .addr-details strong { font-size: 1.1rem; color: var(--primary-dark); display: block; margin-bottom: 5px; }
    .address-card-v3 .addr-details p { margin: 0; color: var(--text-light); }
    .address-card-v3 .check-icon { position: absolute; right: 20px; color: var(--primary-color); font-size: 1.3rem; }
    .rtl .address-card-v3 .check-icon { right: auto; left: 20px; }
    
    .no-address-alert { margin: 30px 0; padding: 30px; background: #fffbeb; border: 1px solid #fde68a; border-radius: 20px; }

    .mini-spinner-v3 { width: 24px; height: 24px; border: 3px solid rgba(255,255,255,0.3); border-top-color: #fff; border-radius: 50%; animation: spin 0.8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }

    .rtl {
      .premium-input-v3 i { left: auto; right: 20px; }
      .premium-input-v3 input { padding: 18px 60px 18px 20px; }
      .payment-option-v3 .opt-check-v3 { right: auto; left: 25px; }
      .actions-footer-v3 i { transform: scaleX(-1); }
      .btn-ghost-v3 i { transform: scaleX(-1); }
      .sidebar-v3 .side-items-v3 { padding-right: 0; padding-left: 15px; }
      @include mobile {
        .premium-input-v3 i { right: 15px; }
        .premium-input-v3 input { padding: 14px 45px 14px 15px; }
      }
    }

    @media (max-width: #{$breakpoint-xl}) {
      .checkout-grid-v3 { grid-template-columns: 1fr; }
      .sidebar-v3 .summary-card-v3 { position: static; }
    }

    @include mobile {
      .checkout-page-v3 { padding: 90px 12px 60px; }

      /* Stepper */
      .checkout-stepper-v3 { 
        gap: 10px; margin-bottom: 30px; padding: 18px 12px; border-radius: 24px;
      }
      .step-v3 {
        gap: 6px;
        .step-circle-v3 { width: 38px; height: 38px; border-radius: 12px; font-size: 1rem; }
        .step-label-v3 { font-size: 0.7rem; letter-spacing: 0; }
      }
      .step-line-v3 { flex: 0 0 20px; }

      /* Form Card */
      .glass-card-v3 { padding: 25px 18px; border-radius: 28px; }

      /* Form Section Title */
      .step-section-v3 {
        .section-badge-v3 { width: 40px; height: 40px; border-radius: 12px; font-size: 1rem; top: -5px; right: -5px; }
        .section-title-v3 { font-size: 1.4rem; margin-bottom: 24px; margin-right: 0 !important; }
      }
      .premium-input-v3 input::placeholder {
        margin-left: 50px;
      }
      /* Form Grid - single column */
      .form-grid-v3 { grid-template-columns: 1fr; gap: 18px; }
      .form-group-v3.full { grid-column: span 1; }
      .form-group-v3 {
        label { font-size: 0.78rem; margin-bottom: 8px; }
        .premium-input-v3 {
          i { top: 15px; left: 15px; font-size: 1rem; }
          input {
            padding: 14px 15px 14px 45px;
            font-size: 1rem; border-radius: 14px;
          }
        }
      }

      /* Payment Options */
      .payment-option-v3 { padding: 18px; gap: 15px; border-radius: 18px;
        .opt-icon-v3 { font-size: 1.5rem; }
        .opt-text-v3 {
          .opt-title-v3 { font-size: 1.05rem; }
          .opt-desc-v3 { font-size: 0.85rem; }
        }
        .opt-check-v3 { right: 15px; top: 15px; font-size: 1.1rem; }
      }

      /* Review Grid */
      .review-grid-v3 { 
        grid-template-columns: 1fr; gap: 20px; padding: 22px 18px; border-radius: 20px;
        .review-item-v3.full { grid-column: span 1; }
        .review-item-v3 p { font-size: 1rem; }
      }

      /* Action Buttons */
      .actions-footer-v3 { 
        margin-top: 30px; flex-wrap: wrap; justify-content: center; gap: 12px;
        &.between { justify-content: space-between; }
        .btn-premium-v3 { padding: 15px 30px; font-size: 1rem; border-radius: 16px; }
        .btn-ghost-v3 { font-size: 0.95rem; }
      }

      /* Order Summary Sidebar */
      .sidebar-v3 {
        .summary-card-v3 { padding: 22px 18px; border-radius: 24px; }
        .side-title-v3 { font-size: 1.1rem; margin-bottom: 18px; }
        .side-items-v3 { max-height: 200px; }
        .side-item-v3 {
          gap: 12px; margin-bottom: 15px;
          .side-img-v3 { width: 55px; height: 55px; }
          .side-info-v3 h5 { font-size: 0.85rem; }
        }
        .side-total-v3 .total-v3 { font-size: 1.5rem; }
      }

      /* Success Screen */
      .success-card-v3 { 
        padding: 50px 20px; border-radius: 30px;
        h1 { font-size: 1.8rem; }
        p { font-size: 1rem; }
        .success-icon-v3 { width: 80px; height: 80px; font-size: 2.5rem; }
      }
    }

    @include small-mobile {
      .checkout-page-v3 { padding: 85px 8px 50px; }
      .checkout-stepper-v3 { padding: 14px 8px; gap: 6px; }
      .step-v3 .step-label-v3 { display: none; }
      .step-line-v3 { flex: 0 0 12px; }
      .glass-card-v3 { padding: 20px 14px; }
    }

  `]
})
export class CheckoutComponent implements OnInit {
  cartItems: any[] = [];
  submitting = false;
  orderSuccess = false;
  paymentMethod: 'cash' | 'credit' = 'cash';
  currentStep: number = 1;
  
  currentUser: any = null;
  addresses: any[] = [];
  selectedAddressId?: number;

  constructor(
    private cartService: CartService,
    private http: HttpClient,
    private router: Router,
    private translate: TranslateService,
    private authService: AuthService,
    private profileService: ProfileService
  ) { }

  ngOnInit(): void {
    this.cartService.cartItems$.subscribe(items => {
      this.cartItems = items;
      if (items.length === 0 && !this.orderSuccess) {
        this.router.navigate(['/cart']);
      }
    });

    this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.profileService.getProfile(user.id).subscribe({
          next: (profile) => {
            this.currentUser = { ...user, ...profile };
          },
          error: () => {
            this.currentUser = user;
          }
        });

        this.profileService.getAddresses(user.id).subscribe({
          next: (addr) => {
            this.addresses = addr;
            if (this.addresses && this.addresses.length > 0) {
              const defaultAddr = this.addresses.find(a => a.isDefault);
              this.selectedAddressId = defaultAddr ? defaultAddr.id : this.addresses[0].id;
            }
          }
        });
      } else {
        this.currentUser = null;
      }
    });
  }

  getSelectedAddress() {
    return this.addresses.find(a => a.id === this.selectedAddressId);
  }

  get currentLang(): string {
    return this.translate.currentLang || 'ar';
  }

  get totalAmount(): number {
    return this.cartService.totalAmount;
  }

  nextStep() {
    if (this.currentStep < 3) {
      this.currentStep++;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  prevStep() {
    if (this.currentStep > 1) {
      this.currentStep--;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  submitOrder(form: NgForm) {
    if (!this.currentUser && form.invalid) return;
    if (this.currentUser && this.addresses.length === 0) return;

    this.submitting = true;
    
    const orderData: any = {
      orderItems: this.cartItems.map(item => ({
        productId: item.productId,
        quantity: item.quantity
      }))
    };

    if (this.currentUser) {
      orderData.userId = this.currentUser.id;
      orderData.addressId = this.selectedAddressId;
      orderData.paymentMethod = this.paymentMethod;
    } else {
      Object.assign(orderData, {
        customerName: form.value.Name || form.value.customerName,
        phone: form.value.phone,
        email: form.value.email,
        address: form.value.address,
        city: form.value.city,
        paymentMethod: this.paymentMethod
      });
    }

    this.http.post<any>(`${environment.apiUrl}/orders`, orderData).subscribe({
      next: (res) => {
        if (this.paymentMethod === 'credit' && res.paymentUrl) {
          window.location.href = res.paymentUrl;
        } else {
          this.submitting = false;
          this.orderSuccess = true;
          this.cartService.clearCart();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      },
      error: (err) => {
        this.submitting = false;
        console.error('Order submission failed', err);
        const errorMsg = `(Status: ${err.status}) ` + (typeof err.error === 'string' ? err.error : (err.error?.message || this.translate.instant('CART.FAILED_MSG')));
        alert(errorMsg);
      }
    });
  }

  initiatePayment(orderId: number) {
    this.http.post<any>(`${environment.apiUrl}/orders/${orderId}/initiate-payment`, {}).subscribe({
      next: (res) => {
        window.location.href = res.paymentUrl;
      },
      error: (err) => {
        this.submitting = false;
        console.error('Payment initiation failed', err);
        const errorMsg = err.error?.message || err.error || 'Failed to initiate payment.';
        alert(`${errorMsg}. Please try again from Order History.`);
      }
    });
  }
}

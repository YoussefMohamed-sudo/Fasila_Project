import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';

import { 
  UserProfile, 
  UpdateProfileDto, 
  UserAddress, 
  CreateAddressDto, 
  OrderResponse 
} from '../../models';

import { AuthService } from '../../core/services/auth.service';
import { ProfileService } from '../../core/services/profile.service';
import { OrderService } from '../../core/services/order.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, TranslateModule],
  template: `
    <div class="profile-page-prime">
      <div class="container">
        <div class="user-profile-header animate-on-scroll">
          <div class="user-avatar-lg">
             {{ userProfile?.username?.charAt(0) || 'U' }}
          </div>
          <div class="user-summary">
            <h1 class="title-prime">{{ 'PROFILE.WELCOME' | translate }}, {{ userProfile?.username || 'User' }}</h1>
            <p class="subtitle">{{ userProfile?.email }}</p>
          </div>
        </div>
        <div class="profile-layout-prime">
          <!-- Sidebar Navigation -->
          <div class="profile-sidebar-prime animate-on-scroll">
            <nav class="profile-nav">
              <button [class.active]="activeTab === 'overview'" (click)="setTab('overview')">
                <i class="fas fa-user-circle"></i> {{ 'PROFILE.OVERVIEW' | translate }}
              </button>
              <button [class.active]="activeTab === 'addresses'" (click)="setTab('addresses')">
                <i class="fas fa-map-marker-alt"></i> {{ 'PROFILE.ADDRESSES' | translate }}
              </button>
              <button [class.active]="activeTab === 'orders'" (click)="setTab('orders')">
                <i class="fas fa-box-open"></i> {{ 'PROFILE.ORDERS' | translate }}
              </button>
              <button class="logout-btn" (click)="logout()">
                <i class="fas fa-sign-out-alt"></i> {{ 'NAV.LOGOUT' | translate }}
              </button>
            </nav>
          </div>

          <!-- Main Content Area -->
          <div class="profile-content-prime animate-on-scroll">
            
            <!-- OVERVIEW TAB -->
            <div class="tab-pane" *ngIf="activeTab === 'overview'">
              <div class="section-header">
                <h2>{{ 'PROFILE.ACCOUNT_DETAILS' | translate }}</h2>
              </div>
              <div class="glass-card-prime profile-details-card">
                <div class="info-group">
                  <label>{{ 'PROFILE.USERNAME' | translate }}</label>
                  <p>{{ userProfile?.username }}</p>
                </div>
                <div class="info-group">
                  <label>{{ 'PROFILE.EMAIL' | translate }}</label>
                  <p>{{ userProfile?.email }}</p>
                </div>
                <div class="info-group">
                  <label>{{ 'PROFILE.FULL_NAME' | translate }}</label>
                  <p *ngIf="!isEditing">{{ userProfile?.fullName || ('PROFILE.NOT_PROVIDED' | translate) }}</p>
                  <input *ngIf="isEditing" type="text" [(ngModel)]="editData.fullName" class="form-control-prime">
                </div>
                <div class="info-group">
                  <label>{{ 'PROFILE.PHONE' | translate }}</label>
                  <p *ngIf="!isEditing">{{ userProfile?.phone || ('PROFILE.NOT_PROVIDED' | translate) }}</p>
                  <input *ngIf="isEditing" type="text" [(ngModel)]="editData.phone" class="form-control-prime">
                </div>
                
                <div class="actions-row mt-30">
                  <button *ngIf="!isEditing" class="btn btn-primary" (click)="toggleEdit()">
                    <i class="fas fa-edit"></i> {{ 'PROFILE.EDIT_PROFILE' | translate }}
                  </button>
                  <button *ngIf="isEditing" class="btn btn-success" (click)="saveProfile()">
                    <i class="fas fa-save"></i> {{ 'COMMON.SAVE' | translate }}
                  </button>
                  <button *ngIf="isEditing" class="btn btn-secondary ml-10" (click)="cancelEdit()">
                    {{ 'COMMON.CANCEL' | translate }}
                  </button>
                </div>
              </div>
            </div>

            <!-- ADDRESSES TAB -->
            <div class="tab-pane" *ngIf="activeTab === 'addresses'">
              <div class="section-header flex-between">
                <h2>{{ 'PROFILE.MY_ADDRESSES' | translate }}</h2>
                <button class="btn btn-sm btn-primary" (click)="showAddressForm = true" *ngIf="!showAddressForm">
                  <i class="fas fa-plus"></i> {{ 'PROFILE.ADD_ADDRESS' | translate }}
                </button>
              </div>

              <div *ngIf="showAddressForm" class="glass-card-prime mb-30 address-form-card">
                <h3>{{ 'PROFILE.NEW_ADDRESS' | translate }}</h3>
                <div class="form-row">
                  <div class="form-group mb-15">
                    <label>{{ 'PROFILE.LABEL' | translate }} (Home, Work, etc.)</label>
                    <input type="text" [(ngModel)]="newAddress.label" class="form-control-prime">
                  </div>
                  <div class="form-group mb-15">
                    <label>{{ 'PROFILE.CITY' | translate }}</label>
                    <input type="text" [(ngModel)]="newAddress.city" class="form-control-prime">
                  </div>
                </div>
                <div class="form-group mb-20">
                  <label>{{ 'PROFILE.ADDRESS_DETAILS' | translate }}</label>
                  <textarea [(ngModel)]="newAddress.address" class="form-control-prime" rows="3"></textarea>
                </div>
                <div class="actions-row">
                  <button class="btn btn-success" (click)="submitAddress()">{{ 'COMMON.SAVE' | translate }}</button>
                  <button class="btn btn-secondary ml-10" (click)="showAddressForm = false">{{ 'COMMON.CANCEL' | translate }}</button>
                </div>
              </div>

              <div class="addresses-grid" *ngIf="addresses.length > 0">
                <div class="address-card-prime" *ngFor="let addr of addresses">
                  <div class="addr-header">
                    <h4><i class="fas fa-map-marker-alt"></i> {{ addr.label }}</h4>
                    <span class="badge" *ngIf="addr.isDefault">{{ 'PROFILE.DEFAULT' | translate }}</span>
                  </div>
                  <div class="addr-body">
                    <p><strong>{{ 'PROFILE.CITY' | translate }}:</strong> {{ addr.city }}</p>
                    <p>{{ addr.address }}</p>
                  </div>
                  <div class="addr-actions">
                    <button class="btn-icon text-danger" (click)="deleteAddress(addr.id)" [title]="'COMMON.DELETE' | translate">
                      <i class="fas fa-trash-alt"></i>
                    </button>
                  </div>
                </div>
              </div>

              <div *ngIf="addresses.length === 0 && !showAddressForm" class="empty-state-prime">
                <i class="far fa-address-book"></i>
                <p>{{ 'PROFILE.NO_ADDRESSES' | translate }}</p>
              </div>
            </div>

            <!-- ORDERS TAB -->
            <div class="tab-pane" *ngIf="activeTab === 'orders'">
              <div class="section-header">
                <h2>{{ 'PROFILE.MY_ORDERS' | translate }}</h2>
              </div>
              
              <div class="orders-list" *ngIf="orders.length > 0">
                <div class="order-card-prime" *ngFor="let order of orders">
                  <div class="order-header">
                    <div class="order-id">#{{ order.id }}</div>
                    <div class="order-date">{{ order.createdAt | date:'medium' }}</div>
                    <div class="order-status" [class]="order.status.toLowerCase()">{{ order.status }}</div>
                  </div>
                  <div class="order-body">
                    <div class="order-items">
                      <span *ngFor="let item of order.orderItems; let last = last">
                        {{ item.productName }} (x{{ item.quantity }})<span *ngIf="!last">, </span>
                      </span>
                    </div>
                    <div class="order-total">
                      {{ 'PROFILE.TOTAL' | translate }}: <strong>{{ order.totalAmount }} {{ 'PRODUCT_DETAILS.SR' | translate }}</strong>
                    </div>
                  </div>
                </div>
              </div>

              <div *ngIf="orders.length === 0" class="empty-state-prime">
                <i class="fas fa-box-open"></i>
                <p>{{ 'PROFILE.NO_ORDERS' | translate }}</p>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    @use 'abstracts' as *;
    .profile-page-prime {
      padding: 140px 0 100px;
      min-height: 100vh;
      background: var(--bg-color);
      position: relative;
      /* Removed overflow: hidden to prevent clipping and scrolling issues */

      &::before {
        content: ''; position: absolute; top: -10%; left: -10%; width: 40%; height: 40%;
        background: radial-gradient(circle, rgba(16, 185, 129, 0.05) 0%, transparent 70%);
        z-index: 0; pointer-events: none;
      }
      &::after {
        content: ''; position: absolute; bottom: -10%; right: -10%; width: 40%; height: 40%;
        background: radial-gradient(circle, rgba(250, 204, 21, 0.05) 0%, transparent 70%);
        z-index: 0; pointer-events: none;
      }

      @media (max-width: 768px) { padding: 100px 0 60px; }
    }
    
    .user-profile-header {
      display: flex; align-items: center; gap: 30px; margin-bottom: 40px;
      padding: 40px; background: white; border-radius: 24px; box-shadow: var(--shadow-sm);
      @media (max-width: 768px) { 
        padding: 20px; 
        flex-direction: column; 
        text-align: center; 
        gap: 20px;
        margin-bottom: 30px;
        border-radius: 16px;
      }
      .user-avatar-lg {
        width: 100px; height: 100px; border-radius: 30px; background: var(--primary-color);
        display: flex; align-items: center; justify-content: center;
        font-size: 3rem; font-weight: 900; color: white;
        box-shadow: 0 15px 30px rgba(16, 185, 129, 0.2);
        @media (max-width: 768px) { width: 70px; height: 70px; font-size: 2rem; border-radius: 15px; }
      }
      .title-prime { 
        margin: 0 0 10px; font-size: 2.2rem; font-weight: 900; color: var(--secondary-color);
        @media (max-width: 768px) { font-size: 1.5rem; word-break: break-word; } 
      }
      .subtitle { 
        color: var(--text-light); font-size: 1.1rem; margin: 0; font-weight: 600;
        @media (max-width: 768px) { font-size: 0.9rem; overflow-wrap: anywhere; } 
      }
    }

    .profile-layout-prime {
      display: grid; grid-template-columns: 280px 1fr; gap: 40px;
      @media (max-width: 992px) { grid-template-columns: 1fr; gap: 20px; }
      
      /* Defensive grid settings to prevent overflow */
      .profile-sidebar-prime, .profile-content-prime { min-width: 0; width: 100%; }
    }

    /* Sidebar Navigation */
    .profile-sidebar-prime {
      .profile-nav {
        display: flex; flex-direction: column; gap: 10px; overflow: auto;
        background: white; padding: 20px; border-radius: 24px; box-shadow: var(--shadow-sm);
        
        @media (max-width: 992px) {
          flex-direction: row;
          padding: 8px;
          overflow-x: auto;
          gap: 8px;
          border-radius: 12px;
          margin-bottom: 20px;
          -webkit-overflow-scrolling: touch;
          max-width: 100%;
          border: 1px solid #f1f5f9;
          
          /* Visual scroll indicator for mobile */
          &::-webkit-scrollbar { height: 4px; display: block; }
          &::-webkit-scrollbar-track { background: #f1f5f9; border-radius: 10px; }
          &::-webkit-scrollbar-thumb { background: var(--primary-color); border-radius: 10px; }
        }
        
        button {
          display: flex; align-items: center; gap: 15px; padding: 15px 20px;
          border-radius: 16px; border: none; background: transparent;
          font-size: 1.05rem; font-weight: 700; color: var(--secondary-color);
          cursor: pointer; transition: var(--transition); text-align: inherit;
          white-space: nowrap; flex-shrink: 0;
          i { font-size: 1.2rem; width: 24px; text-align: center; color: var(--text-light); transition: 0.3s; }
          
          @media (max-width: 992px) {
            padding: 10px 15px; font-size: 0.9rem; border: 1px solid #f1f5f9;
            &.active { background: var(--primary-color); color: white; border-color: var(--primary-color);
              i { color: white; }
            }
          }
          @media (max-width: 400px) { padding: 8px 12px; font-size: 0.85rem; }
          &:hover { background: #f1f5f9; color: var(--primary-color); i { color: var(--primary-color); } }
          &.active { background: var(--primary-color); color: white; box-shadow: 0 10px 20px rgba(16, 185, 129, 0.2); i { color: white; } }
          &.logout-btn { 
            margin-top: 20px; border-top: 1px dashed #e2e8f0; border-radius: 0 0 16px 16px; padding-top: 20px; color: #ef4444; 
            @media (max-width: 992px) { margin-top: 0; border-top: none; padding: 12px 18px; }
            i { color: #ef4444; } &:hover { background: #fef2f2; } 
          }
        }
      }
    }

    /* Animation Helpers */
    .animate-on-scroll {
      opacity: 0; transform: translateY(30px); transition: all 0.8s cubic-bezier(0.16, 1, 0.3, 1);
      &.visible { opacity: 1; transform: translateY(0); }
    }

    /* Main Content */
    .section-header { 
      margin-bottom: 25px; 
      h2 { font-size: 1.6rem; font-weight: 800; color: var(--secondary-color); margin: 0; @media (max-width: 768px) { font-size: 1.3rem; } } 
    }
    .flex-between { 
      display: flex; justify-content: space-between; align-items: center; 
      @media (max-width: 768px) { flex-direction: column; align-items: stretch; gap: 15px; }
    }
    
    .glass-card-prime { 
      background: white; border-radius: 24px; padding: 30px; box-shadow: var(--shadow-sm); border: 1px solid rgba(0,0,0,0.03); 
      @media (max-width: 768px) { padding: 20px; border-radius: 16px; } 
      @media (max-width: 480px) { padding: 15px; }
    }
    
    /* Overview Tab */
    .profile-details-card {
      .info-group {
        margin-bottom: 25px; padding-bottom: 25px; border-bottom: 1px solid #f1f5f9;
        &:last-child { border-bottom: none; margin-bottom: 0; padding-bottom: 0; }
        label { display: block; font-size: 0.8rem; font-weight: 800; color: var(--text-light); text-transform: uppercase; margin-bottom: 8px; letter-spacing: 1px; }
        p { 
          font-size: 1rem; font-weight: 600; color: var(--secondary-color); margin: 0; 
          overflow-wrap: anywhere; word-break: break-word;
        }
      }
    }

    .form-control-prime {
      width: 100%; padding: 12px 18px; border-radius: 12px;
      border: 1px solid #e2e8f0; font-size: 1rem; color: var(--secondary-color);
      transition: all 0.3s;
      &:focus { border-color: var(--primary-color); outline: none; box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1); }
    }

    /* Addresses Tab */
    .addresses-grid { 
      display: grid; 
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); 
      gap: 15px;
      @media (max-width: 480px) { grid-template-columns: 1fr; }
    }
    .address-card-prime {
      background: white; border-radius: 20px; padding: 25px; border: 1px solid #e2e8f0;
      transition: var(--transition); position: relative;
      @media (max-width: 768px) { padding: 15px; border-radius: 16px; }
      &:hover { border-color: var(--primary-color); box-shadow: var(--shadow-sm); transform: translateY(-5px); }
      .addr-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;
        h4 { margin: 0; font-size: 1.1rem; font-weight: 800; color: var(--secondary-color); display: flex; align-items: center; gap: 8px; i { color: var(--primary-color); } 
          @media (max-width: 768px) { font-size: 1rem; }
        }
        .badge { background: rgba(16,185,129,0.1); color: var(--primary-color); padding: 4px 10px; border-radius: 20px; font-size: 0.75rem; font-weight: 700; }
      }
      .addr-body { color: #64748b; font-size: 0.95rem; line-height: 1.5; p { margin: 0 0 5px; } 
        @media (max-width: 768px) { font-size: 0.85rem; }
      }
      .addr-actions { margin-top: 20px; border-top: 1px dashed #e2e8f0; padding-top: 15px; display: flex; justify-content: flex-end;
        .btn-icon { background: none; border: none; font-size: 1.1rem; cursor: pointer; transition: 0.3s; opacity: 0.7; &:hover { opacity: 1; transform: scale(1.1); } }
      }
    }

    /* Orders Tab */
    .orders-list { display: flex; flex-direction: column; gap: 20px; }
    .order-card-prime {
      background: white; border-radius: 20px; padding: 25px; border: 1px solid #e2e8f0;
      @media (max-width: 768px) { padding: 15px; border-radius: 16px; }
      .order-header { 
        display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; padding-bottom: 15px; border-bottom: 1px dashed #e2e8f0;
        @media (max-width: 768px) { flex-direction: column; align-items: flex-start; gap: 10px; }
        .order-id { font-weight: 800; font-size: 1.1rem; color: var(--secondary-color); @media (max-width: 768px) { font-size: 1rem; } }
        .order-date { color: var(--text-light); font-size: 0.9rem; }
        .order-status { font-weight: 700; padding: 5px 12px; border-radius: 20px; font-size: 0.8rem; text-transform: uppercase;
          &.pending { background: #fef3c7; color: #d97706; }
          &.processing { background: #e0e7ff; color: #4338ca; }
          &.shipped, &.completed { background: #d1fae5; color: #059669; }
          &.cancelled { background: #fee2e2; color: #b91c1c; }
        }
      }
      .order-body { 
        display: flex; justify-content: space-between; align-items: center; 
        @media (max-width: 768px) { flex-direction: column; align-items: stretch; gap: 15px; }
        .order-items { 
          color: #64748b; font-size: 0.95rem; flex: 1; padding-right: 20px; 
          @media (max-width: 768px) { padding-right: 0; overflow-wrap: anywhere; word-break: break-word; } 
        }
        .order-total { 
          font-size: 1.1rem; color: var(--secondary-color); 
          strong { font-size: 1.3rem; font-weight: 900; color: var(--primary-color); }
          @media (max-width: 768px) { display: flex; justify-content: space-between; align-items: center; width: 100%; border-top: 1px solid #f1f5f9; padding-top: 15px; }
        }
      }
    }

    .empty-state-prime {
      text-align: center; padding: 60px 20px; background: white; border-radius: 24px; border: 1px dashed #cbd5e1;
      i { font-size: 3rem; color: #cbd5e1; margin-bottom: 20px; }
      p { font-size: 1.1rem; color: #64748b; font-weight: 600; margin: 0; }
    }
  `]
})
export class ProfileComponent implements OnInit, OnDestroy {
  activeTab: 'overview' | 'addresses' | 'orders' = 'overview';
  
  userProfile: UserProfile | null = null;
  addresses: UserAddress[] = [];
  orders: OrderResponse[] = [];
  
  isEditing = false;
  editData: UpdateProfileDto = { fullName: '', phone: '' };
  
  showAddressForm = false;
  newAddress: CreateAddressDto = { label: '', city: '', address: '', isDefault: false };

  private authSub?: Subscription;

  constructor(
    private authService: AuthService,
    private profileService: ProfileService,
    private orderService: OrderService,
    private translate: TranslateService
  ) { }

  ngOnInit() {
    this.authSub = this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.loadProfile(user.id);
        this.loadAddresses(user.id);
        this.loadOrders(user.id);
      } else {
        // Redirect to login if not logged in
        window.location.href = '/login';
      }
    });

    setTimeout(() => {
      this.initAnimations();
    }, 100);
  }

  ngOnDestroy() {
    if (this.authSub) this.authSub.unsubscribe();
  }

  setTab(tab: 'overview' | 'addresses' | 'orders') {
    this.activeTab = tab;
  }

  loadProfile(userId: number) {
    this.profileService.getProfile(userId).subscribe({
      next: (profile) => {
        this.userProfile = profile;
        this.editData = { fullName: profile.fullName || '', phone: profile.phone || '' };
      }
    });
  }

  loadAddresses(userId: number) {
    this.profileService.getAddresses(userId).subscribe({
      next: (addr) => this.addresses = addr
    });
  }

  loadOrders(userId: number) {
    this.orderService.getOrders(userId).subscribe({
      next: (orders) => this.orders = orders
    });
  }

  toggleEdit() {
    this.isEditing = true;
  }

  cancelEdit() {
    this.isEditing = false;
    if (this.userProfile) {
      this.editData = { fullName: this.userProfile.fullName || '', phone: this.userProfile.phone || '' };
    }
  }

  saveProfile() {
    if (this.userProfile?.id) {
      this.profileService.updateProfile(this.userProfile.id, this.editData).subscribe({
        next: (updatedProfile) => {
          this.userProfile = updatedProfile;
          this.isEditing = false;
        }
      });
    }
  }

  submitAddress() {
    if (this.userProfile?.id && this.newAddress.city && this.newAddress.address && this.newAddress.label) {
      this.profileService.addAddress(this.userProfile.id, this.newAddress).subscribe({
        next: () => {
          this.loadAddresses(this.userProfile!.id);
          this.showAddressForm = false;
          this.newAddress = { label: '', city: '', address: '', isDefault: false };
        }
      });
    }
  }

  deleteAddress(addressId: number) {
    if (this.userProfile?.id && confirm('Are you sure you want to delete this address?')) {
      this.profileService.deleteAddress(this.userProfile.id, addressId).subscribe({
        next: () => this.loadAddresses(this.userProfile!.id)
      });
    }
  }

  logout() {
    this.authService.logout();
    window.location.href = '/login';
  }

  private initAnimations() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.animate-on-scroll').forEach(el => observer.observe(el));
  }
}
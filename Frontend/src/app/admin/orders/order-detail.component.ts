import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { AdminOrderService } from '../services/admin-order.service';

@Component({
  selector: 'app-admin-order-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslateModule, FormsModule],
  template: `
    <div class="admin-page-header">
      <div class="header-left">
        <button class="btn-back" [routerLink]="['/admin/orders']">
          <i class="fas fa-arrow-left"></i>
        </button>
        <div class="header-text">
          <h1>{{ 'ADMIN.ORDER_DETAILS' | translate }} #{{ orderId }}</h1>
          <span class="date">{{ order?.createdAt | date:'long' }}</span>
        </div>
      </div>
      <div class="header-actions">
        <select class="status-select" [(ngModel)]="newStatus" [class]="newStatus.toLowerCase()">
          <option value="Pending">{{ 'ADMIN.STATUS_PENDING' | translate }}</option>
          <option value="Processing">{{ 'ADMIN.STATUS_PROCESSING' | translate }}</option>
          <option value="Shipped">{{ 'ADMIN.STATUS_SHIPPED' | translate }}</option>
          <option value="Delivered">{{ 'ADMIN.STATUS_DELIVERED' | translate }}</option>
          <option value="Cancelled">{{ 'ADMIN.STATUS_CANCELLED' | translate }}</option>
        </select>
        <button class="btn-update" (click)="updateStatus()" [disabled]="updating">
          <i class="fas" [class.fa-save]="!updating" [class.fa-spinner]="updating" [class.fa-spin]="updating"></i>
          {{ 'ADMIN.STATUS_UPDATE' | translate }}
        </button>
      </div>
    </div>

    <div class="detail-grid" *ngIf="order">
      <!-- Main Content -->
      <div class="main-content">
        <div class="admin-card mb-4">
          <h3 class="card-title">{{ 'ADMIN.ORDER_ITEMS' | translate }}</h3>
          <div class="order-items">
            <div class="order-item" *ngFor="let item of order.orderItems">
              <div class="item-img">
                <img [src]="item.productImageUrl || 'assets/images/placeholder.png'" [alt]="item.productName">
              </div>
              <div class="item-info">
                <h4 class="name">{{ item.productName }}</h4>
                <p class="qty">{{ 'CART.QUANTITY' | translate }}: {{ item.quantity }}</p>
              </div>
              <div class="item-price">
                <span class="unit">{{ item.unitPrice }}</span>
                <span class="total">{{ item.totalPrice }} {{ 'PRODUCT_DETAILS.SR' | translate }}</span>
              </div>
            </div>
          </div>
          <div class="order-total-bar mt-4">
            <div class="total-row">
              <span>{{ 'CART.TOTAL' | translate }}</span>
              <span class="final-total">{{ order.totalAmount }} {{ 'PRODUCT_DETAILS.SR' | translate }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Sidebar -->
      <div class="sidebar-content">
        <div class="admin-card mb-4">
          <h3 class="card-title">
            <i class="fas fa-shipping-fast me-2"></i>
            {{ 'ADMIN.SHIPPING_INFO' | translate }}
          </h3>
          <div class="info-list">
            <div class="info-item">
              <span class="label">{{ 'ORDER.CUSTOMER_NAME' | translate }}</span>
              <span class="value">{{ order.customerName }}</span>
            </div>
            <div class="info-item">
              <span class="label">{{ 'ORDER.PHONE' | translate }}</span>
              <span class="value">{{ order.phone }}</span>
            </div>
            <div class="info-item">
              <span class="label">{{ 'ORDER.EMAIL' | translate }}</span>
              <span class="value">{{ order.email }}</span>
            </div>
            <div class="info-item">
              <span class="label">{{ 'ORDER.CITY' | translate }}</span>
              <span class="value">{{ order.city }}</span>
            </div>
            <div class="info-item">
              <span class="label">{{ 'ORDER.ADDRESS' | translate }}</span>
              <span class="value">{{ order.address }}</span>
            </div>
          </div>
        </div>

        <div class="admin-card" *ngIf="order.notes">
          <h3 class="card-title">
             <i class="fas fa-sticky-note me-2"></i>
             {{ 'ADMIN.NOTES' | translate }}
          </h3>
          <p class="notes-text">{{ order.notes }}</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .admin-page-header {
      display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px;
      .header-left { display: flex; align-items: center; gap: 20px; }
      .btn-back { width: 40px; height: 40px; border-radius: 10px; border: 1.5px solid #e2e8f0; background: #fff; color: #64748b; cursor: pointer; }
      h1 { font-size: 1.8rem; font-weight: 800; color: #0f172a; margin: 0; }
      .date { color: #94a3b8; font-size: 0.9rem; }
      .header-actions { display: flex; gap: 12px; }
    }

    .status-select {
      padding: 10px 20px; border-radius: 10px; border: 1.5px solid #e2e8f0; font-weight: 700; cursor: pointer; outline: none;
      &.pending { background: #fffbeb; border-color: #fcd34d; color: #92400e; }
      &.processing { background: #f0fdf4; border-color: #86efac; color: #166534; }
      &.shipped { background: #eff6ff; border-color: #93c5fd; color: #1e40af; }
      &.delivered { background: #ecfdf5; border-color: #059669; color: #065f46; }
      &.cancelled { background: #fef2f2; border-color: #fca5a5; color: #991b1b; }
    }

    .btn-update {
      background: #0f172a; color: #fff; border: none; padding: 10px 25px; border-radius: 10px; font-weight: 700; cursor: pointer;
      display: flex; align-items: center; gap: 8px; transition: 0.3s;
      &:hover { background: #000; box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
      &:disabled { opacity: 0.7; cursor: not-allowed; }
    }

    .detail-grid { display: grid; grid-template-columns: 1.8fr 1fr; gap: 25px; }

    .admin-card { background: #fff; padding: 30px; border-radius: 20px; border: 1px solid #f1f5f9; box-shadow: 0 2px 8px rgba(0,0,0,0.02); }
    .card-title { font-size: 1.1rem; font-weight: 800; color: #1e293b; margin-bottom: 25px; padding-bottom: 12px; border-bottom: 1px solid #f8fafc; }

    .order-items {
      .order-item {
        display: flex; align-items: center; gap: 20px; padding: 15px 0; border-bottom: 1px solid #f8fafc;
        &:last-child { border: none; }
        .item-img { width: 70px; height: 70px; border-radius: 12px; overflow: hidden; border: 1px solid #f1f5f9; img { width: 100%; height: 100%; object-fit: cover; } }
        .item-info { flex: 1; .name { font-size: 1rem; font-weight: 700; color: #0f172a; margin: 0; } p { font-size: 0.9rem; color: #64748b; margin-top: 4px; } }
        .item-price { text-align: right; display: flex; flex-direction: column; .unit { font-size: 0.8rem; color: #94a3b8; } .total { font-weight: 800; color: #0f172a; } }
      }
    }

    .final-total { font-size: 1.5rem; font-weight: 900; color: #059669; }

    .info-list {
      .info-item {
        display: flex; flex-direction: column; margin-bottom: 18px;
        &:last-child { margin-bottom: 0; }
        .label { font-size: 0.75rem; text-transform: uppercase; font-weight: 700; color: #94a3b8; margin-bottom: 4px; letter-spacing: 0.05em; }
        .value { font-weight: 700; color: #1e293b; font-size: 1rem; }
      }
    }

    [dir='rtl'] .btn-back i { transform: scaleX(-1); }

    @media (max-width: 992px) {
      .detail-grid { grid-template-columns: 1fr; }
      .admin-page-header { flex-direction: column; align-items: flex-start; gap: 20px; .header-actions { width: 100%; .status-select { flex: 1; } } }
    }
  `]
})
export class OrderDetailComponent implements OnInit {
  orderId: number = 0;
  order: any = null;
  newStatus: string = '';
  updating = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private orderService: AdminOrderService,
    private translate: TranslateService
  ) { }

  ngOnInit(): void {
    this.orderId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadOrder();
  }

  loadOrder() {
    this.orderService.getOrderById(this.orderId).subscribe({
      next: (res) => {
        this.order = res;
        this.newStatus = res.status;
      },
      error: (err) => {
        console.error('Error loading order', err);
        this.router.navigate(['/admin/orders']);
      }
    });
  }

  updateStatus() {
    this.updating = true;
    this.orderService.updateOrderStatus(this.orderId, this.newStatus).subscribe({
      next: () => {
        this.updating = false;
        this.loadOrder(); // Reload to refresh history or update timestamp if added later
      },
      error: (err) => {
        this.updating = false;
        alert('Update failed: ' + (err.error || err.message));
      }
    });
  }
}

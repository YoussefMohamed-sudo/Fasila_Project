import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AdminOrderService } from '../services/admin-order.service';

@Component({
  selector: 'app-admin-order-list',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslateModule],
  template: `
    <div class="admin-page-header">
      <div class="header-content">
        <h1>{{ 'ADMIN.ORDERS' | translate }}</h1>
        <p>{{ 'ADMIN.ORDERS_SUBTITLE' | translate }}</p>
      </div>
    </div>

    <div class="admin-card">
      <div class="table-container custom-scrollbar">
        <table class="admin-table">
          <thead>
            <tr>
              <th>{{ 'ADMIN.ORDER_ID' | translate }}</th>
              <th>{{ 'ADMIN.CUSTOMER' | translate }}</th>
              <th>{{ 'ADMIN.DATE' | translate }}</th>
              <th>{{ 'ADMIN.TOTAL' | translate }}</th>
              <th>{{ 'ADMIN.STATUS' | translate }}</th>
              <th>{{ 'ADMIN.ACTIONS' | translate }}</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let order of orders">
              <td>#{{ order.id }}</td>
              <td>
                <div class="customer-info">
                  <span class="name">{{ order.customerName }}</span>
                  <span class="email">{{ order.email }}</span>
                </div>
              </td>
              <td>{{ order.createdAt | date:'short' }}</td>
              <td class="total-cell">{{ order.totalAmount }} {{ 'PRODUCT_DETAILS.SR' | translate }}</td>
              <td>
                <span class="status-badge" [ngClass]="order.status.toLowerCase()">
                  {{ 'ADMIN.STATUS_' + order.status.toUpperCase() | translate }}
                </span>
              </td>
              <td class="actions">
                <button class="btn-icon" [routerLink]="['/admin/orders', order.id]" [title]="'ADMIN.EDIT' | translate">
                  <i class="far fa-eye"></i>
                </button>
                <button class="btn-icon delete" (click)="deleteOrder(order.id)" [title]="'ADMIN.DELETE' | translate">
                  <i class="far fa-trash-alt"></i>
                </button>
              </td>
            </tr>
            <tr *ngIf="orders.length === 0">
              <td colspan="6" class="text-center py-5">
                <div class="empty-state">
                  <i class="fas fa-shopping-bag mb-3" style="font-size: 3rem; color: #e2e8f0;"></i>
                  <p>{{ 'ADMIN.NO_ORDERS_FOUND' | translate }}</p>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .admin-page-header {
      margin-bottom: 30px;
      h1 { font-size: 2rem; font-weight: 800; color: #0f172a; margin-bottom: 5px; }
      p { color: #64748b; font-size: 1rem; }
    }

    .admin-card {
      background: #fff;
      border-radius: 16px;
      padding: 24px;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
      border: 1px solid #f1f5f9;
    }

    .admin-table {
      width: 100%;
      border-collapse: separate;
      border-spacing: 0;
      
      th {
        padding: 16px;
        text-align: left;
        font-weight: 700;
        color: #475569;
        background: #f8fafc;
        border-bottom: 2px solid #f1f5f9;
        &:first-child { border-top-left-radius: 12px; }
        &:last-child { border-top-right-radius: 12px; }
      }

      td {
        padding: 16px;
        vertical-align: middle;
        border-bottom: 1px solid #f1f5f9;
      }

      .customer-info {
        display: flex;
        flex-direction: column;
        .name { font-weight: 700; color: #1e293b; }
        .email { font-size: 0.8rem; color: #94a3b8; }
      }

      .total-cell { font-weight: 800; color: #059669; }

      .status-badge {
        padding: 6px 12px;
        border-radius: 9999px;
        font-size: 0.75rem;
        font-weight: 700;
        text-transform: uppercase;
        
        &.pending { background: #fef3c7; color: #92400e; }
        &.processing { background: #dcfce7; color: #166534; }
        &.shipped { background: #dbeafe; color: #1e40af; }
        &.delivered { background: #ecfdf5; color: #065f46; border: 1px solid #059669; }
        &.cancelled { background: #fee2e2; color: #991b1b; }
      }

      .actions {
        display: flex;
        gap: 8px;
        .btn-icon {
          width: 32px; height: 32px; border-radius: 8px; border: 1.5px solid #e2e8f0;
          background: #fff; color: #64748b; cursor: pointer; transition: all 0.2s;
          display: flex; align-items: center; justify-content: center;
          &:hover { background: #f8fafc; border-color: #cbd5e1; color: #1e293b; }
          &.delete:hover { background: #fee2e2; border-color: #fca5a5; color: #ef4444; }
        }
      }
    }

    [dir='rtl'] .admin-table th { text-align: right; }
  `]
})
export class OrderListComponent implements OnInit {
  orders: any[] = [];

  constructor(private orderService: AdminOrderService, private translate: TranslateService) { }

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders() {
    this.orderService.getOrders().subscribe({
      next: (res) => this.orders = res,
      error: (err) => console.error('Error loading orders', err)
    });
  }

  deleteOrder(id: number) {
    if (confirm(this.translate.instant('ADMIN.CONFIRM_DELETE_ORDER'))) {
      this.orderService.deleteOrder(id).subscribe({
        next: () => this.loadOrders(),
        error: (err) => alert('Delete failed: ' + (err.error || err.message))
      });
    }
  }
}

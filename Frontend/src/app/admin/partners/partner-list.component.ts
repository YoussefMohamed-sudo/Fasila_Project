import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PartnerService } from '../../core/services/partner.service';
import { Partner } from '../../models';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-admin-partner-list',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslateModule],
  template: `
    <div class="admin-page">
      <div class="admin-page-header">
        <div class="header-content">
          <h1>{{ 'ADMIN.PARTNER_MANAGEMENT' | translate }}</h1>
          <p>{{ 'ADMIN.PARTNER_MANAGEMENT_SUBTITLE' | translate }}</p>
        </div>
        <div class="header-actions">
          <button class="btn-admin btn-primary" routerLink="/admin/partners/new">
            {{ 'ADMIN.ADD_NEW_PARTNER' | translate }}
          </button>
        </div>
      </div>
      <div class="admin-card">
        <div class="card-body">
          <div class="admin-table-container">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>{{ 'ADMIN.LOGO' | translate }}</th>
                  <th>{{ 'ADMIN.NAME' | translate }}</th>
                  <th>{{ 'ADMIN.WEBSITE' | translate }}</th>
                  <th>{{ 'ADMIN.DISPLAY_ORDER' | translate }}</th>
                  <th>{{ 'ADMIN.STATUS' | translate }}</th>
                  <th width="150" class="text-right">{{ 'ADMIN.ACTIONS' | translate }}</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let partner of paginatedPartners">
                  <td [attr.data-label]="'ADMIN.LOGO' | translate">
                    <img [src]="partner.logoUrl" [alt]="translate.currentLang === 'ar' ? partner.nameAr : partner.nameEn" class="table-img logo-contain">
                  </td>
                  <td [attr.data-label]="'ADMIN.NAME' | translate">
                    <div class="item-info">
                      <span class="item-title">{{ translate.currentLang === 'ar' ? partner.nameAr : partner.nameEn }}</span>
                      <span class="item-id">ID: #{{ partner.id }}</span>
                    </div>
                  </td>
                  <td [attr.data-label]="'ADMIN.WEBSITE' | translate">
                    <a *ngIf="partner.websiteUrl" [href]="partner.websiteUrl" target="_blank" class="website-link">
                      <i class="fas fa-external-link-alt"></i>
                      {{ partner.websiteUrl }}
                    </a>
                    <span *ngIf="!partner.websiteUrl" class="text-lighter">-</span>
                  </td>
                  <td [attr.data-label]="'ADMIN.DISPLAY_ORDER' | translate">
                    <span class="order-badge">
                      <i class="fas fa-sort-numeric-down"></i>
                      {{ partner.displayOrder }}
                    </span>
                  </td>
                  <td [attr.data-label]="'ADMIN.STATUS' | translate">
                    <span class="status-badge" [class.status-active]="partner.isActive" [class.status-inactive]="!partner.isActive">
                      <i class="fas" [class.fa-check-circle]="partner.isActive" [class.fa-times-circle]="!partner.isActive"></i>
                      {{ partner.isActive ? ('ADMIN.ACTIVE' | translate) : ('ADMIN.INACTIVE' | translate) }}
                    </span>
                  </td>
                  <td class="text-right" [attr.data-label]="'ADMIN.ACTIONS' | translate">
                    <div class="action-btns">
                      <button 
                        class="btn-icon btn-edit" 
                        [routerLink]="['/admin/partners/edit', partner.id]" 
                        [title]="'ADMIN.EDIT' | translate"
                      >
                        <i class="fas fa-edit"></i>
                      </button>
                      <button 
                        class="btn-icon btn-delete" 
                        (click)="deletePartner(partner.id)" 
                        [title]="'ADMIN.DELETE' | translate"
                      >
                        <i class="fas fa-trash-alt"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>

            <div class="admin-empty-state" *ngIf="paginatedPartners.length === 0">
              <div class="empty-icon text-muted">
                <i class="fas fa-handshake-slash"></i>
              </div>
              <h3>{{ 'ADMIN.NO_PARTNERS_FOUND' | translate }}</h3>
              <p>{{ 'ADMIN.NO_PARTNERS_DESC' | translate }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Pagination UI -->
      <div class="admin-pagination" *ngIf="totalPages > 1">
        <button [disabled]="currentPage === 1" (click)="onPageChange(currentPage - 1)">
          <i class="fas fa-chevron-left" *ngIf="!translate.currentLang.includes('ar')"></i>
          <i class="fas fa-chevron-right" *ngIf="translate.currentLang.includes('ar')"></i>
        </button>
        <button 
          *ngFor="let page of getPages()" 
          [class.active]="page === currentPage" 
          (click)="onPageChange(page)"
        >
          {{ page }}
        </button>
        <button [disabled]="currentPage === totalPages" (click)="onPageChange(currentPage + 1)">
          <i class="fas fa-chevron-right" *ngIf="!translate.currentLang.includes('ar')"></i>
          <i class="fas fa-chevron-left" *ngIf="translate.currentLang.includes('ar')"></i>
        </button>
      </div>
    </div>
  `,
  styles: [`
    @use '../styles/admin-shared' as *;

    .table-img {
      width: 60px;
      height: 60px;
      border-radius: 10px;
      background: white;
      padding: 4px;
      object-fit: contain;

      &.logo-contain {
        object-fit: contain;
      }
    }

    .item-id {
      font-family: 'SF Mono', 'Monaco', 'Inconsolata', monospace;
      background: var(--admin-light-green);
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      display: inline-block;
      width: fit-content;
    }

    .website-link {
      color: var(--admin-primary);
      text-decoration: none;
      font-weight: 600;
      font-size: var(--admin-font-size-sm);
      display: flex;
      align-items: center;
      gap: 6px;
      &:hover { text-decoration: underline; }
    }

    .order-badge {
      font-size: var(--admin-font-size-sm);
      color: var(--admin-text-light);
      display: flex;
      align-items: center;
      gap: 6px;
      font-weight: 700;
    }

    .action-btns {
      display: flex;
      gap: 0.75rem;
      justify-content: flex-end;
    }
  `]
})
export class AdminPartnerListComponent implements OnInit {
  partners: Partner[] = [];
  paginatedPartners: Partner[] = [];
  currentPage = 1;
  pageSize = 10;
  totalItems = 0;
  totalPages = 0;

  constructor(private partnerService: PartnerService, public translate: TranslateService) { }

  ngOnInit(): void {
    this.loadPartners();
  }

  loadPartners() {
    this.partnerService.getAll().subscribe(partners => {
      this.partners = partners;
      this.updatePagination();
    });
  }

  updatePagination() {
    this.totalItems = this.partners.length;
    this.totalPages = Math.ceil(this.totalItems / this.pageSize);
    if (this.currentPage > this.totalPages) this.currentPage = this.totalPages || 1;

    const start = (this.currentPage - 1) * this.pageSize;
    this.paginatedPartners = this.partners.slice(start, start + this.pageSize);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  onPageChange(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updatePagination();
    }
  }

  getPages(): number[] {
    const pages = [];
    for (let i = 1; i <= this.totalPages; i++) {
      pages.push(i);
    }
    return pages;
  }

  deletePartner(id: number) {
    if (confirm(this.translate.instant('ADMIN.DELETE_PARTNER_CONFIRM'))) {
      this.partnerService.delete(id).subscribe(() => {
        this.loadPartners();
      });
    }
  }
}

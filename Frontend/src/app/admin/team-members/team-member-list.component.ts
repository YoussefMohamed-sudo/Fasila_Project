import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TeamMemberService } from '../../core/services/team-member.service';
import { TeamMember } from '../../models';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-admin-team-member-list',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslateModule, FormsModule],
  template: `
    <div class="admin-page">
      <div class="admin-page-header">
        <div class="header-content">
          <h1>{{ 'ADMIN.TEAM_MANAGEMENT' | translate }}</h1>
          <p>{{ 'ADMIN.TEAM_MANAGEMENT_SUBTITLE' | translate }}</p>
        </div>
        <div class="header-actions">
          <button class="btn-admin btn-primary" routerLink="/admin/team-members/new">
            <i class="fas fa-plus"></i>
            {{ 'ADMIN.ADD_NEW_MEMBER' | translate }}
          </button>
        </div>
      </div>

      <div class="admin-card">
        <div class="card-header">
          <div class="card-header-actions">
            <div class="admin-search-bar">
              <input 
                type="text" 
                [(ngModel)]="searchTerm" 
                (input)="filterMembers()"
                placeholder="{{ 'ADMIN.SEARCH_TEAM_MEMBERS' | translate }}"
              />
              <i class="fas fa-search search-icon"></i>
            </div>
          </div>
        </div>
        <div class="card-body">
          <div class="admin-table-container">
            <table class="admin-table">
              <thead>
                <tr>
                  <th width="80">{{ 'ADMIN.IMAGE' | translate }}</th>
                  <th>{{ 'ADMIN.NAME' | translate }}</th>
                  <th>{{ 'ADMIN.ROLE' | translate }}</th>
                  <th>{{ 'ADMIN.DISPLAY_ORDER' | translate }}</th>
                  <th>{{ 'ADMIN.STATUS' | translate }}</th>
                  <th width="150" class="text-right">{{ 'ADMIN.ACTIONS' | translate }}</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let member of paginatedMembers">
                  <td [attr.data-label]="'ADMIN.IMAGE' | translate">
                    <img [src]="member.imageUrl || 'assets/images/placeholder-avatar.jpg'" [alt]="member.nameEn" class="table-img circle-img">
                  </td>
                  <td [attr.data-label]="'ADMIN.NAME' | translate">
                    <div class="item-info">
                      <span class="item-title">{{ translate.currentLang.includes('ar') ? member.nameAr : member.nameEn }}</span>
                      <span class="item-id">ID: #{{ member.id }}</span>
                    </div>
                  </td>
                  <td [attr.data-label]="'ADMIN.POSITION' | translate">
                    <span class="category-tag">
                      <i class="fas fa-id-badge"></i>
                      {{ translate.currentLang.includes('ar') ? member.roleAr : member.roleEn }}
                    </span>
                  </td>
                  <td [attr.data-label]="'ADMIN.DISPLAY_ORDER' | translate">
                    <span class="order-badge">
                      <i class="fas fa-sort-numeric-down"></i>
                      {{ member.displayOrder }}
                    </span>
                  </td>
                  <td [attr.data-label]="'ADMIN.STATUS' | translate">
                    <span class="status-badge" [class.status-active]="member.isActive" [class.status-inactive]="!member.isActive">
                      <i class="fas" [class.fa-check-circle]="member.isActive" [class.fa-times-circle]="!member.isActive"></i>
                      {{ member.isActive ? ('ADMIN.ACTIVE' | translate) : ('ADMIN.INACTIVE' | translate) }}
                    </span>
                  </td>
                  <td class="text-right" [attr.data-label]="'ADMIN.ACTIONS' | translate">
                    <div class="action-btns">
                      <button 
                        class="btn-icon btn-edit" 
                        [routerLink]="['/admin/team-members/edit', member.id]" 
                        [title]="'ADMIN.EDIT' | translate"
                      >
                        <i class="fas fa-user-edit"></i>
                      </button>
                      <button 
                        class="btn-icon btn-delete" 
                        (click)="deleteMember(member.id)" 
                        [title]="'ADMIN.DELETE' | translate"
                      >
                        <i class="fas fa-user-minus"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>

            <div class="admin-empty-state" *ngIf="filteredMembers.length === 0">
              <div class="empty-icon text-muted">
                <i class="fas fa-users-slash"></i>
              </div>
              <h3>{{ 'ADMIN.NO_TEAM_MEMBERS_FOUND' | translate }}</h3>
              <p>{{ 'ADMIN.NO_TEAM_MEMBERS_DESC' | translate }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Pagination -->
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

      &.circle-img {
        border-radius: 50%;
        border: 2px solid var(--admin-secondary-bg);
        box-shadow: 0 2px 8px rgba(16, 185, 129, 0.2);
      }
    }

    .item-id {
      font-family: 'SF Mono', 'Monaco', 'Inconsolata', monospace;
      background: var(--admin-light-green);
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
    }

    .order-badge {
      font-size: var(--admin-font-size-sm);
      color: var(--admin-text-light);
      display: flex;
      align-items: center;
      gap: 6px;
      font-weight: 700;
    }

    .category-tag {
      background: #f1f8f4;
      color: var(--admin-primary);
      padding: 5px 12px;
      border-radius: var(--admin-radius-sm);
      font-weight: 700;
      font-size: var(--admin-font-size-sm);
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .action-btns {
      display: flex;
      gap: 0.75rem;
      justify-content: flex-end;
    }
  `]
})
export class AdminTeamMemberListComponent implements OnInit {
  teamMembers: TeamMember[] = [];
  filteredMembers: TeamMember[] = [];
  paginatedMembers: TeamMember[] = [];
  searchTerm: string = '';

  // Pagination
  currentPage = 1;
  pageSize = 10;
  totalItems = 0;
  totalPages = 0;

  constructor(private teamMemberService: TeamMemberService, public translate: TranslateService) { }

  ngOnInit(): void {
    this.loadTeamMembers();
  }

  loadTeamMembers() {
    this.teamMemberService.getAll().subscribe(members => {
      this.teamMembers = members;
      this.filterMembers();
    });
  }

  filterMembers() {
    if (!this.searchTerm.trim()) {
      this.filteredMembers = [...this.teamMembers];
    } else {
      const term = this.searchTerm.toLowerCase();
      this.filteredMembers = this.teamMembers.filter(m =>
        m.nameEn.toLowerCase().includes(term) ||
        m.nameAr.includes(term) ||
        m.roleEn.toLowerCase().includes(term) ||
        m.roleAr.includes(term)
      );
    }
    this.updatePagination();
  }

  updatePagination() {
    this.totalItems = this.filteredMembers.length;
    this.totalPages = Math.ceil(this.totalItems / this.pageSize);
    if (this.currentPage > this.totalPages) this.currentPage = this.totalPages || 1;

    const start = (this.currentPage - 1) * this.pageSize;
    this.paginatedMembers = this.filteredMembers.slice(start, start + this.pageSize);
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

  deleteMember(id: number) {
    if (confirm(this.translate.instant('ADMIN.DELETE_TEAM_MEMBER_CONFIRM'))) {
      this.teamMemberService.delete(id).subscribe(() => {
        this.loadTeamMembers();
      });
    }
  }
}

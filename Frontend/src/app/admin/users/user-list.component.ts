import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { UserService } from '../../services/user.service';
import { User, UserRole } from '../../models';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AuthService } from '../../core/services/auth.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin-user-list',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslateModule, FormsModule],
  template: `
    <div class="admin-page">
      <div class="admin-page-header">
        <div class="header-content">
          <h1>{{ 'ADMIN.USER_MANAGEMENT' | translate }}</h1>
          <p>{{ 'ADMIN.USER_MANAGEMENT_SUBTITLE' | translate }}</p>
        </div>
        <div class="header-actions">
          <button class="btn-admin btn-primary" routerLink="/admin/users/new">
            <i class="fas fa-plus"></i>
            {{ 'ADMIN.ADD_NEW_USER' | translate }}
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
                (input)="filterUsers()"
                placeholder="{{ 'ADMIN.SEARCH_USERS' | translate }}"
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
                  <th>{{ 'ADMIN.USER' | translate }}</th>
                  <th>{{ 'ADMIN.ROLE' | translate }}</th>
                  <th>{{ 'ADMIN.STATUS' | translate }}</th>
                  <th>{{ 'ADMIN.JOINED_DATE' | translate }}</th>
                  <th width="150" class="text-right">{{ 'ADMIN.ACTIONS' | translate }}</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let user of paginatedUsers">
                  <td [attr.data-label]="'ADMIN.USER' | translate">
                    <div class="user-info-flex">
                      <div class="avatar-circle">
                        {{ user.username.charAt(0).toUpperCase() }}
                      </div>
                      <div class="item-info">
                        <span class="item-title">{{ user.username }}</span>
                        <span class="item-id">{{ user.email }}</span>
                      </div>
                    </div>
                  </td>
                  <td [attr.data-label]="'ADMIN.ROLE' | translate">
                    <span class="status-badge" [ngClass]="getRoleClass(user.role)">
                      <i class="fas" [ngClass]="getRoleIcon(user.role)"></i>
                      {{ getRoleName(user.role) }}
                    </span>
                  </td>
                  <td [attr.data-label]="'ADMIN.STATUS' | translate">
                    <span class="status-badge" [class.status-active]="user.isActive" [class.status-inactive]="!user.isActive">
                      <i class="fas" [class.fa-check-circle]="user.isActive" [class.fa-times-circle]="!user.isActive"></i>
                      {{ user.isActive ? ('ADMIN.ACTIVE' | translate) : ('ADMIN.INACTIVE' | translate) }}
                    </span>
                  </td>
                  <td [attr.data-label]="'ADMIN.DATE' | translate">
                    <span class="date-text">
                      <i class="far fa-calendar-alt"></i>
                      {{ user.createdAt | date:'mediumDate' }}
                    </span>
                  </td>
                  <td class="text-right" [attr.data-label]="'ADMIN.ACTIONS' | translate">
                    <div class="action-btns">
                      <button 
                        *ngIf="isAdmin"
                        class="btn-icon btn-edit" 
                        [routerLink]="['/admin/users/edit', user.id]" 
                        [title]="'ADMIN.EDIT' | translate"
                      >
                        <i class="fas fa-user-shield"></i>
                      </button>
                      <button 
                        class="btn-icon btn-delete" 
                        (click)="deleteUser(user.id)" 
                        [title]="'ADMIN.DELETE' | translate"
                      >
                        <i class="fas fa-user-slash"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>

            <div class="admin-empty-state" *ngIf="filteredUsers.length === 0">
              <div class="empty-icon text-muted">
                <i class="fas fa-users-slash"></i>
              </div>
              <h3>{{ 'ADMIN.NO_USERS_FOUND' | translate }}</h3>
              <p>{{ 'ADMIN.NO_USERS_DESC' | translate }}</p>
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
    .user-info-flex {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .avatar-circle {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--admin-primary), var(--admin-dark-green));
      color: black;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 1.1rem;
      border: 2px solid var(--admin-secondary-bg);
      box-shadow: 0 2px 8px rgba(16, 185, 129, 0.2);
    }

    .status-badge {
      &.admin { background: #fee2e2; color: #991b1b; }
      &.editor { background: #fef3c7; color: #92400e; }
      &.viewer { background: #f1f5f9; color: #64748b; }
      
      &:hover { filter: brightness(0.95); }
    }

    .item-id {
      font-family: 'SF Mono', 'Monaco', 'Inconsolata', monospace;
      background: var(--admin-light-green);
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
    }

    .date-text {
      font-size: var(--admin-font-size-sm);
      color: var(--admin-text-light);
      display: flex;
      align-items: center;
      gap: 6px;
      font-weight: 600;
    }

    .action-btns {
      display: flex;
      gap: 0.75rem;
      justify-content: flex-end;
    }
  `]
})
export class AdminUserListComponent implements OnInit {
  users: User[] = [];
  filteredUsers: User[] = [];
  paginatedUsers: User[] = [];
  searchTerm: string = '';
  isAdmin = false;

  // Pagination
  currentPage = 1;
  pageSize = 10;
  totalItems = 0;
  totalPages = 0;

  constructor(
    private userService: UserService,
    public translate: TranslateService,
    private authService: AuthService
  ) {
    this.isAdmin = this.authService.isAdmin();
  }

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers() {
    this.userService.getAll().subscribe(users => {
      this.users = users;
      this.filterUsers();
    });
  }

  filterUsers() {
    if (!this.searchTerm.trim()) {
      this.filteredUsers = [...this.users];
    } else {
      const term = this.searchTerm.toLowerCase();
      this.filteredUsers = this.users.filter(u =>
        u.email.toLowerCase().includes(term) ||
        u.username.toLowerCase().includes(term)
      );
    }
    this.updatePagination();
  }

  updatePagination() {
    this.totalItems = this.filteredUsers.length;
    this.totalPages = Math.ceil(this.totalItems / this.pageSize);
    if (this.currentPage > this.totalPages) this.currentPage = this.totalPages || 1;

    const start = (this.currentPage - 1) * this.pageSize;
    this.paginatedUsers = this.filteredUsers.slice(start, start + this.pageSize);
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

  deleteUser(id: number) {
    if (confirm(this.translate.instant('ADMIN.DELETE_USER_CONFIRM'))) {
      this.userService.delete(id).subscribe(() => {
        this.loadUsers();
      });
    }
  }

  getRoleName(role: UserRole): string {
    switch (role) {
      case UserRole.Admin: return this.translate.instant('ADMIN.ROLE_ADMIN');
      case UserRole.Editor: return this.translate.instant('ADMIN.ROLE_EDITOR');
      case UserRole.Viewer: return this.translate.instant('ADMIN.ROLE_VIEWER');
      default: return 'Unknown';
    }
  }

  getRoleIcon(role: UserRole): string {
    switch (role) {
      case UserRole.Admin: return 'fa-shield-alt';
      case UserRole.Editor: return 'fa-user-edit';
      default: return 'fa-user';
    }
  }

  getRoleClass(role: UserRole): string {
    switch (role) {
      case UserRole.Admin: return 'admin';
      case UserRole.Editor: return 'editor';
      default: return 'viewer';
    }
  }
}

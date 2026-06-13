import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ContactService, ContactMessage } from '../../services/contact.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-admin-message-list',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
  template: `
    <div class="admin-page">
      <!-- Header -->
      <div class="admin-page-header">
        <div class="header-content">
          <h1>{{ 'ADMIN.MESSAGE_MANAGEMENT' | translate }}</h1>
          <p>{{ 'ADMIN.MESSAGE_MANAGEMENT_SUBTITLE' | translate }}</p>
        </div>
      </div>

      <!-- Statistics Cards -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon stat-icon-total">
            <i class="fas fa-envelope"></i>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ messages.length }}</div>
            <div class="stat-label">{{ 'ADMIN.TOTAL_MESSAGES' | translate }}</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon stat-icon-unread">
            <i class="fas fa-envelope-open"></i>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ getUnreadCount() }}</div>
            <div class="stat-label">{{ 'ADMIN.UNREAD_MESSAGES' | translate }}</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon stat-icon-job">
            <i class="fas fa-briefcase"></i>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ getJobApplicationsCount() }}</div>
            <div class="stat-label">{{ 'ADMIN.JOB_APPLICATIONS' | translate }}</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon stat-icon-contact">
            <i class="fas fa-comments"></i>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ getContactMessagesCount() }}</div>
            <div class="stat-label">{{ 'ADMIN.CONTACT_MESSAGES' | translate }}</div>
          </div>
        </div>
      </div>

      <!-- Main Card -->
      <div class="admin-card">
        <div class="card-header">
          <div class="card-header-actions">
            <!-- Search -->
            <div class="search-bar">
              <i class="fas fa-search search-icon"></i>
              <input
                type="text"
                [(ngModel)]="searchQuery"
                (input)="filterMessages()"
                [placeholder]="'ADMIN.SEARCH_MESSAGES' | translate"
                class="search-input"
              />
              <button *ngIf="searchQuery" (click)="clearSearch()" class="clear-btn">
                <i class="fas fa-times-circle"></i>
              </button>
            </div>
            <!-- Filters -->
            <div class="filters-group">
              <div class="filter-item">
                <i class="fas fa-tag filter-icon"></i>
                <select [(ngModel)]="selectedType" (change)="filterMessages()" class="filter-select">
                  <option value="all">{{ 'ADMIN.ALL_TYPES' | translate }}</option>
                  <option value="contact">{{ 'ADMIN.TYPE_CONTACT' | translate }}</option>
                  <option value="job">{{ 'ADMIN.TYPE_JOB' | translate }}</option>
                </select>
              </div>
              <div class="filter-item">
                <i class="fas fa-eye filter-icon"></i>
                <select [(ngModel)]="selectedStatus" (change)="filterMessages()" class="filter-select">
                  <option value="all">{{ 'ADMIN.ALL_STATUS' | translate }}</option>
                  <option value="unread">{{ 'ADMIN.UNREAD' | translate }}</option>
                  <option value="read">{{ 'ADMIN.READ' | translate }}</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div class="card-body">
          <div class="admin-table-container">
            <table class="admin-table">
              <thead>
                <tr>
                  <th width="40"></th>
                  <th>{{ 'ADMIN.NAME' | translate }}</th>
                  <th>{{ 'CATEGORY' | translate }}</th>
                  <th>{{ 'ADMIN.SUBJECT_MESSAGE' | translate }}</th>
                  <th>{{ 'ADMIN.DATE' | translate }}</th>
                  <th width="150">{{ 'ADMIN.ACTIONS' | translate }}</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let msg of paginatedMessages" [class.unread]="!msg.isRead">
                  <td>
                    <i class="fas fa-circle status-dot" [class.read]="msg.isRead" [title]="msg.isRead ? ('ADMIN.READ' | translate) : ('ADMIN.UNREAD' | translate)"></i>
                  </td>
                  <td>
                    <div class="item-info">
                      <span class="item-title">{{ msg.name }}</span>
                      <span class="item-email">{{ msg.email }}</span>
                    </div>
                  </td>
                  <td>
                    <span class="badge" [class.badge-job]="msg.messageType === 'job'" [class.badge-contact]="msg.messageType === 'contact'">
                      <i class="fas" [class.fa-briefcase]="msg.messageType === 'job'" [class.fa-envelope]="msg.messageType === 'contact'"></i>
                      {{ (msg.messageType === 'job' ? 'ADMIN.TYPE_JOB' : 'ADMIN.TYPE_CONTACT') | translate }}
                    </span>
                  </td>
                  <td>
                    <div class="message-preview">
                      {{ msg.message | slice:0:60 }}{{ msg.message.length > 60 ? '...' : '' }}
                    </div>
                  </td>
                  <td>
                    <div class="date-text">
                      <i class="far fa-calendar-alt"></i>
                      {{ msg.createdAt | date:'dd/MM/yyyy HH:mm' }}
                    </div>
                  </td>
                  <td>
                    <div class="action-buttons">
                      <button class="btn-action btn-view" (click)="viewMessage(msg)" [title]="'ADMIN.VIEW_ALL' | translate">
                        <i class="fas fa-eye"></i>
                      </button>
                      <button class="btn-action btn-delete" (click)="deleteMessage(msg.id)" [title]="'ADMIN.DELETE' | translate">
                        <i class="fas fa-trash-alt"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>

            <!-- Empty State -->
            <div class="empty-state" *ngIf="paginatedMessages.length === 0">
              <div class="empty-icon">
                <i class="fas fa-inbox"></i>
              </div>
              <h3>{{ 'ADMIN.NO_MESSAGES_FOUND' | translate }}</h3>
              <p>{{ 'ADMIN.NO_MESSAGES_DESC' | translate }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Message Details Modal -->
      <div class="modal-backdrop" *ngIf="selectedMessage" (click)="closeModal()">
        <div class="modal-container" (click)="$event.stopPropagation()">
          <!-- Modal Header -->
          <div class="modal-header">
            <div class="modal-header-left">
              <div class="type-icon" [class.type-job]="selectedMessage.messageType === 'job'" [class.type-contact]="selectedMessage.messageType === 'contact'">
                <i class="fas" [class.fa-briefcase]="selectedMessage.messageType === 'job'" [class.fa-envelope]="selectedMessage.messageType === 'contact'"></i>
              </div>
              <div>
                <h3>{{ 'ADMIN.MESSAGE_DETAILS' | translate }}</h3>
                <span class="type-label">{{ (selectedMessage.messageType === 'job' ? 'ADMIN.TYPE_JOB' : 'ADMIN.TYPE_CONTACT') | translate }}</span>
              </div>
            </div>
            <button class="btn-close" (click)="closeModal()">
              <i class="fas fa-times"></i>
            </button>
          </div>

          <!-- Modal Body -->
          <div class="modal-body">
            <!-- Sender Info Cards -->
            <div class="info-grid">
              <div class="info-item">
                <div class="info-icon">
                  <i class="fas fa-user"></i>
                </div>
                <div class="info-details">
                  <span class="info-label">{{ 'ADMIN.FROM' | translate }}</span>
                  <span class="info-value">{{ selectedMessage.name }}</span>
                </div>
              </div>
              <div class="info-item">
                <div class="info-icon">
                  <i class="fas fa-envelope"></i>
                </div>
                <div class="info-details">
                  <span class="info-label">{{ 'CONTACT.EMAIL_TITLE' | translate }}</span>
                  <span class="info-value">{{ selectedMessage.email }}</span>
                </div>
              </div>
              <div class="info-item">
                <div class="info-icon">
                  <i class="fas fa-phone-alt"></i>
                </div>
                <div class="info-details">
                  <span class="info-label">{{ 'CONTACT.PHONE_TITLE' | translate }}</span>
                  <span class="info-value">{{ selectedMessage.phone || 'N/A' }}</span>
                </div>
              </div>
              <div class="info-item">
                <div class="info-icon">
                  <i class="fas fa-calendar-alt"></i>
                </div>
                <div class="info-details">
                  <span class="info-label">{{ 'ADMIN.DATE' | translate }}</span>
                  <span class="info-value">{{ selectedMessage.createdAt | date:'dd/MM/yyyy HH:mm' }}</span>
                </div>
              </div>
            </div>

            <!-- Position Badge (Job only) -->
            <div class="position-wrapper" *ngIf="selectedMessage.messageType === 'job' && selectedMessage.position">
              <span class="position-badge">
                <i class="fas fa-user-tie"></i>
                {{ ('CONTACT.POSITION_' + (selectedMessage.position.toUpperCase().replace(' ', '_') || '')) | translate }}
              </span>
            </div>

            <!-- Message Content -->
            <div class="message-section">
              <h4>
                <i class="fas fa-comment-dots"></i>
                {{ (selectedMessage.messageType === 'contact' ? 'CONTACT.MESSAGE' : 'CONTACT.COVER_LETTER') | translate }}
              </h4>
              <div class="message-box">
                {{ selectedMessage.message }}
              </div>
            </div>

            <!-- CV Gallery -->
            <div class="cv-section" *ngIf="selectedMessage.cvImages && selectedMessage.cvImages.length > 0">
              <div class="cv-header">
                <h4>
                  <i class="fas fa-images"></i>
                  {{ 'ADMIN.CV_PAGES' | translate }}
                </h4>
                <span class="page-indicator">{{ currentCvPage + 1 }} / {{ selectedMessage.cvImages.length }}</span>
              </div>

              <!-- Main Viewer -->
              <div class="cv-viewer">
                <button class="nav-btn nav-prev" (click)="previousCvPage()" [disabled]="currentCvPage === 0">
                  <i class="fas fa-chevron-left"></i>
                </button>
                <div class="cv-image-wrapper">
                  <img [src]="selectedMessage.cvImages[currentCvPage]" [alt]="'Page ' + (currentCvPage + 1)" class="cv-main-image" />
                </div>
                <button class="nav-btn nav-next" (click)="nextCvPage()" [disabled]="currentCvPage === selectedMessage.cvImages.length - 1">
                  <i class="fas fa-chevron-right"></i>
                </button>
              </div>

              <!-- Thumbnails -->
              <div class="cv-thumbnails" *ngIf="selectedMessage.cvImages.length > 1">
                <div
                  *ngFor="let img of selectedMessage.cvImages; let i = index"
                  class="thumbnail"
                  [class.active]="i === currentCvPage"
                  (click)="goToCvPage(i)">
                  <img [src]="img" [alt]="'Thumb ' + (i + 1)" />
                  <span class="thumbnail-number">{{ i + 1 }}</span>
                </div>
              </div>

            </div>
          </div>

          <!-- Modal Footer -->
          <div class="modal-footer">
            <button class="btn-footer btn-soft" (click)="toggleReadStatus(selectedMessage)">
              <i class="fas" [class.fa-envelope-open]="selectedMessage.isRead" [class.fa-envelope]="!selectedMessage.isRead"></i>
              {{ selectedMessage.isRead ? ('ADMIN.MARK_UNREAD' | translate) : ('ADMIN.MARK_READ' | translate) }}
            </button>
            <a [href]="'mailto:' + selectedMessage.email" class="btn-footer btn-primary">
              <i class="fas fa-reply"></i>
              {{ 'ADMIN.REPLY_VIA_EMAIL' | translate }}
            </a>
            <button class="btn-footer btn-danger" (click)="deleteMessage(selectedMessage.id); closeModal()">
              <i class="fas fa-trash-alt"></i>
              {{ 'ADMIN.DELETE' | translate }}
            </button>
          </div>
        </div>
      </div>

      <!-- Pagination -->
      <div class="pagination" *ngIf="totalPages > 1">
        <button class="pagination-btn" [disabled]="currentPage === 1" (click)="onPageChange(currentPage - 1)">
          <i class="fas fa-chevron-left" *ngIf="!translate.currentLang.includes('ar')"></i>
          <i class="fas fa-chevron-right" *ngIf="translate.currentLang.includes('ar')"></i>
        </button>
        <button
          *ngFor="let page of getPages()"
          class="pagination-btn"
          [class.active]="page === currentPage"
          (click)="onPageChange(page)">
          {{ page }}
        </button>
        <button class="pagination-btn" [disabled]="currentPage === totalPages" (click)="onPageChange(currentPage + 1)">
          <i class="fas fa-chevron-right" *ngIf="!translate.currentLang.includes('ar')"></i>
          <i class="fas fa-chevron-left" *ngIf="translate.currentLang.includes('ar')"></i>
        </button>
      </div>
    </div>
  `,
  styles: [`
    /* ========== CSS Variables ========== */
    :host {
      --primary: #1a4d2e;
      --primary-light: #2e6b46;
      --primary-soft: rgba(26, 77, 46, 0.08);
      --accent: #ff9f43;
      --accent-soft: rgba(255, 159, 67, 0.1);
      --danger: #e74c3c;
      --danger-soft: rgba(231, 76, 60, 0.1);
      --success: #27ae60;
      --text-dark: #2c3e50;
      --text-light: #7f8c8d;
      --border: #ecf0f1;
      --bg-light: #f8fafc;
      --card-bg: #ffffff;
      --shadow-sm: 0 4px 12px rgba(0,0,0,0.04);
      --shadow-md: 0 8px 24px rgba(0,0,0,0.08);
      --radius-md: 12px;
      --radius-lg: 16px;
      --transition: all 0.2s ease;
    }

    /* ========== Layout ========== */
    .admin-page {
      padding: 24px;
      background: var(--bg-light);
      min-height: 100vh;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    }

    .admin-page-header {
      margin-bottom: 32px;
    }
    .admin-page-header h1 {
      font-size: 28px;
      font-weight: 700;
      color: var(--text-dark);
      margin: 0 0 8px;
    }
    .admin-page-header p {
      color: var(--text-light);
      margin: 0;
      font-size: 15px;
    }

    /* ========== Statistics Cards ========== */
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }
    .stat-card {
      background: var(--card-bg);
      border-radius: var(--radius-lg);
      padding: 24px;
      display: flex;
      align-items: center;
      gap: 20px;
      box-shadow: var(--shadow-sm);
      transition: var(--transition);
      border: 1px solid var(--border);
    }
    .stat-card:hover {
      transform: translateY(-4px);
      box-shadow: var(--shadow-md);
      border-color: var(--primary-light);
    }
    .stat-icon {
      width: 56px;
      height: 56px;
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
      color: white;
    }
    .stat-icon-total { background: linear-gradient(145deg, #667eea, #5a67d8); }
    .stat-icon-unread { background: linear-gradient(145deg, #f6b83d, #f39c12); }
    .stat-icon-job { background: linear-gradient(145deg, #48c9b0, #1abc9c); }
    .stat-icon-contact { background: linear-gradient(145deg, #e67e22, #d35400); }
    .stat-content { flex: 1; }
    .stat-value {
      font-size: 32px;
      font-weight: 800;
      color: var(--text-dark);
      line-height: 1.2;
      margin-bottom: 4px;
    }
    .stat-label {
      font-size: 13px;
      font-weight: 600;
      color: var(--text-light);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    /* ========== Main Card & Table ========== */
    .admin-card {
      background: var(--card-bg);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-sm);
      border: 1px solid var(--border);
      overflow: hidden;
      margin-bottom: 24px;
    }
    .card-header {
      padding: 20px 24px;
      border-bottom: 1px solid var(--border);
      background: white;
    }
    .card-header-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      align-items: center;
    }

    /* Search */
    .search-bar {
      flex: 1;
      min-width: 280px;
      display: flex;
      align-items: center;
      background: var(--bg-light);
      border: 1px solid var(--border);
      border-radius: 40px;
      padding: 0 16px;
      transition: var(--transition);
    }
    .search-bar:focus-within {
      border-color: var(--primary);
      box-shadow: 0 0 0 3px var(--primary-soft);
    }
    .search-icon {
      color: var(--text-light);
      margin-right: 10px;
      font-size: 14px;
    }
    .search-input {
      flex: 1;
      border: none;
      background: transparent;
      padding: 12px 0;
      font-size: 14px;
      outline: none;
    }
    .clear-btn {
      background: transparent;
      border: none;
      color: var(--text-light);
      padding: 6px;
      cursor: pointer;
      transition: var(--transition);
      border-radius: 50%;
    }
    .clear-btn:hover {
      color: var(--danger);
      background: var(--danger-soft);
    }

    /* Filters */
    .filters-group {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }
    .filter-item {
      display: flex;
      align-items: center;
      gap: 8px;
      background: var(--bg-light);
      border: 1px solid var(--border);
      border-radius: 40px;
      padding: 4px 16px;
    }
    .filter-icon { color: var(--text-light); font-size: 13px; }
    .filter-select {
      border: none;
      background: transparent;
      padding: 8px 0;
      font-size: 14px;
      font-weight: 500;
      color: var(--primary);
      cursor: pointer;
      outline: none;
    }

    /* Table */
    .admin-table-container {
      overflow-x: auto;
    }
    .admin-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 14px;
    }
    .admin-table th {
      text-align: left;
      padding: 16px 20px;
      background: #f9fbfd;
      color: var(--text-light);
      font-weight: 600;
      font-size: 13px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      border-bottom: 1px solid var(--border);
    }
    .admin-table td {
      padding: 16px 20px;
      border-bottom: 1px solid var(--border);
      color: var(--text-dark);
      vertical-align: middle;
    }
    .admin-table tr:last-child td { border-bottom: none; }
    .admin-table tr.unread {
      background: var(--accent-soft);
    }

    .status-dot {
      font-size: 10px;
      color: var(--accent);
    }
    .status-dot.read { color: var(--border); }

    .item-info {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .item-title {
      font-weight: 700;
      color: var(--text-dark);
    }
    .item-email {
      font-size: 12px;
      color: var(--text-light);
      background: var(--bg-light);
      padding: 2px 10px;
      border-radius: 20px;
      display: inline-block;
      width: fit-content;
    }

    .badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 14px;
      border-radius: 40px;
      font-size: 12px;
      font-weight: 600;
      background: var(--bg-light);
      color: var(--text-light);
      border: 1px solid var(--border);
    }
    .badge-job { background: #e8f5f2; color: #1abc9c; border-color: #b2ebe0; }
    .badge-contact { background: #fff0e6; color: #e67e22; border-color: #fad1b0; }

    .message-preview {
      max-width: 300px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      color: var(--text-light);
    }

    .date-text {
      display: flex;
      align-items: center;
      gap: 6px;
      color: var(--text-light);
      font-size: 13px;
    }
    .date-text i { color: var(--primary); }

    .action-buttons {
      display: flex;
      gap: 8px;
      justify-content: flex-end;
    }
    .btn-action {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      border: none;
      background: transparent;
      color: var(--text-light);
      cursor: pointer;
      transition: var(--transition);
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .btn-action:hover {
      background: var(--primary-soft);
      color: var(--primary);
      transform: translateY(-2px);
    }
    .btn-delete:hover { background: var(--danger-soft); color: var(--danger); }

    /* Empty State */
    .empty-state {
      text-align: center;
      padding: 60px 20px;
      color: var(--text-light);
    }
    .empty-icon {
      font-size: 48px;
      color: var(--border);
      margin-bottom: 16px;
    }
    .empty-state h3 {
      font-size: 18px;
      margin: 0 0 8px;
      color: var(--text-dark);
    }
    .empty-state p { margin: 0; }

    /* ========== Modal ========== */
    .modal-backdrop {
      position: fixed;
      top: 0; left: 0; width: 100%; height: 100%;
      background: rgba(0,0,0,0.5);
      backdrop-filter: blur(4px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 2000;
      animation: fadeIn 0.2s ease;
    }
    .modal-container {
      background: white;
      width: 95%;
      max-width: 1000px;
      max-height: 90vh;
      border-radius: 20px;
      box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      animation: slideUp 0.25s ease;
    }

    /* Modal Header */
    .modal-header {
      padding: 24px 28px;
      background: white;
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .modal-header-left {
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .type-icon {
      width: 48px;
      height: 48px;
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
      color: white;
    }
    .type-job { background: linear-gradient(145deg, #48c9b0, #1abc9c); }
    .type-contact { background: linear-gradient(145deg, #e67e22, #d35400); }
    .modal-header-left h3 {
      margin: 0 0 4px;
      font-size: 20px;
      font-weight: 700;
      color: var(--text-dark);
    }
    .type-label {
      font-size: 12px;
      font-weight: 600;
      color: var(--text-light);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .btn-close {
      width: 40px;
      height: 40px;
      border-radius: 12px;
      border: none;
      background: var(--bg-light);
      color: var(--text-light);
      font-size: 18px;
      cursor: pointer;
      transition: var(--transition);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .btn-close:hover {
      background: var(--danger-soft);
      color: var(--danger);
      transform: rotate(90deg);
    }

    /* Modal Body */
    .modal-body {
      padding: 28px;
      overflow-y: auto;
      flex: 1;
      background: var(--bg-light);
    }

    /* Info Grid */
    .info-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
      margin-bottom: 28px;
    }
    .info-item {
      background: white;
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 16px;
      display: flex;
      align-items: center;
      gap: 14px;
      transition: var(--transition);
    }
    .info-item:hover {
      box-shadow: var(--shadow-sm);
      border-color: var(--primary-light);
    }
    .info-icon {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      background: var(--primary-soft);
      color: var(--primary);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
    }
    .info-details {
      flex: 1;
    }
    .info-label {
      display: block;
      font-size: 11px;
      font-weight: 600;
      color: var(--text-light);
      text-transform: uppercase;
      letter-spacing: 0.3px;
      margin-bottom: 4px;
    }
    .info-value {
      font-weight: 700;
      color: var(--text-dark);
      word-break: break-word;
    }

    /* Position Badge */
    .position-wrapper {
      text-align: center;
      margin-bottom: 24px;
    }
    .position-badge {
      background: linear-gradient(145deg, #3498db, #2980b9);
      color: white;
      padding: 8px 20px;
      border-radius: 40px;
      font-size: 14px;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 10px;
      box-shadow: 0 4px 12px rgba(52,152,219,0.3);
    }

    /* Message Section */
    .message-section {
      margin-bottom: 28px;
    }
    .message-section h4 {
      margin: 0 0 12px;
      font-size: 16px;
      font-weight: 600;
      color: var(--text-dark);
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .message-section h4 i { color: var(--primary); }
    .message-box {
      background: white;
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 20px;
      line-height: 1.7;
      color: var(--text-dark);
      white-space: pre-wrap;
      font-size: 15px;
    }

    /* CV Section */
    .cv-section {
      background: white;
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 20px;
    }
    .cv-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 20px;
    }
    .cv-header h4 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
      color: var(--text-dark);
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .page-indicator {
      background: var(--primary-soft);
      color: var(--primary);
      padding: 6px 16px;
      border-radius: 40px;
      font-size: 13px;
      font-weight: 700;
    }

    .cv-viewer {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 20px;
    }
    .cv-image-wrapper {
      flex: 1;
      background: var(--bg-light);
      border-radius: 12px;
      border: 1px solid var(--border);
      padding: 10px;
      max-height: 600px;
      overflow: auto;
      display: flex;
      justify-content: center;
    }
    .cv-main-image {
      max-width: 100%;
      height: auto;
      display: block;
      border-radius: 8px;
    }
    .nav-btn {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      border: 1px solid var(--border);
      background: white;
      color: var(--text-dark);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: var(--transition);
    }
    .nav-btn:hover:not(:disabled) {
      background: var(--primary);
      color: white;
      border-color: var(--primary);
    }
    .nav-btn:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    /* Thumbnails */
    .cv-thumbnails {
      display: flex;
      gap: 12px;
      overflow-x: auto;
      padding-bottom: 10px;
      margin-bottom: 20px;
    }
    .thumbnail {
      flex-shrink: 0;
      width: 90px;
      height: 110px;
      border-radius: 10px;
      overflow: hidden;
      border: 3px solid transparent;
      cursor: pointer;
      position: relative;
      transition: var(--transition);
      background: white;
      box-shadow: 0 2px 6px rgba(0,0,0,0.06);
    }
    .thumbnail img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .thumbnail-number {
      position: absolute;
      bottom: 6px;
      right: 6px;
      background: var(--primary);
      color: white;
      padding: 2px 8px;
      border-radius: 12px;
      font-size: 11px;
      font-weight: 700;
    }
    .thumbnail.active {
      border-color: var(--primary);
      transform: scale(1.02);
    }

    /* CV Actions */
    .cv-actions {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
    }
    .btn-outline, .btn-primary {
      padding: 10px 20px;
      border-radius: 40px;
      font-size: 14px;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      transition: var(--transition);
      border: none;
    }
    .btn-outline {
      background: white;
      border: 1px solid var(--border);
      color: var(--text-dark);
    }
    .btn-outline:hover {
      background: var(--bg-light);
      border-color: var(--primary);
    }
    .btn-primary {
      background: var(--primary);
      color: white;
    }
    .btn-primary:hover {
      background: var(--primary-light);
      transform: translateY(-2px);
      box-shadow: 0 6px 14px rgba(26,77,46,0.3);
    }

    /* Modal Footer */
    .modal-footer {
      padding: 20px 28px;
      background: white;
      border-top: 1px solid var(--border);
      display: flex;
      gap: 12px;
      justify-content: flex-end;
    }
    .btn-footer {
      padding: 10px 20px;
      border-radius: 40px;
      font-size: 14px;
      font-weight: 600;
      border: none;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      transition: var(--transition);
      text-decoration: none;
    }
    .btn-soft {
      background: var(--bg-light);
      color: var(--text-dark);
      border: 1px solid var(--border);
    }
    .btn-soft:hover {
      background: var(--border);
    }
    .btn-primary {
      background: var(--primary);
      color: white;
    }
    .btn-primary:hover {
      background: var(--primary-light);
    }
    .btn-danger {
      background: var(--danger);
      color: white;
    }
    .btn-danger:hover {
      background: #c0392b;
    }

    /* ========== Pagination ========== */
    .pagination {
      display: flex;
      justify-content: center;
      gap: 8px;
      margin-top: 24px;
    }
    .pagination-btn {
      min-width: 40px;
      height: 40px;
      border-radius: 12px;
      border: 1px solid var(--border);
      background: white;
      color: var(--text-dark);
      font-weight: 600;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: var(--transition);
    }
    .pagination-btn.active {
      background: var(--primary);
      color: white;
      border-color: var(--primary);
    }
    .pagination-btn:hover:not(:disabled):not(.active) {
      background: var(--primary-soft);
      border-color: var(--primary);
    }
    .pagination-btn:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    /* ========== Animations ========== */
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    @keyframes slideUp {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }

    /* ========== RTL Support ========== */
    :host-context([dir="rtl"]) {
      .search-icon { margin-right: 0; margin-left: 10px; }
      .filter-item { flex-direction: row-reverse; }
      .admin-table th { text-align: right; }
      .action-buttons { justify-content: flex-start; }
      .modal-header-left { flex-direction: row-reverse; }
      .cv-actions { justify-content: flex-start; }
      .modal-footer { justify-content: flex-start; }
    }

    /* ========== Responsive ========== */
    @media (max-width: 768px) {
      .admin-page { padding: 16px; }
      .stats-grid { grid-template-columns: 1fr; }
      .card-header-actions { flex-direction: column; align-items: stretch; }
      .search-bar { min-width: 100%; }
      .filters-group { width: 100%; }
      .filter-item { flex: 1; }

      .admin-table thead { display: none; }
      .admin-table tr {
        display: block;
        margin-bottom: 16px;
        border: 1px solid var(--border);
        border-radius: 12px;
        background: white;
      }
      .admin-table td {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 12px 16px;
        border-bottom: 1px solid var(--border);
      }
      .admin-table td:before {
        content: attr(data-label);
        font-weight: 700;
        color: var(--text-light);
        text-transform: uppercase;
        font-size: 12px;
      }
      .action-buttons { justify-content: center; }

      .modal-container { width: 98%; max-height: 98vh; }
      .modal-header { padding: 20px; }
      .modal-body { padding: 20px; }
      .info-grid { grid-template-columns: 1fr; }
      .cv-viewer { flex-direction: column; }
      .nav-btn { display: none; }
      .cv-actions { flex-direction: column; }
      .modal-footer { flex-direction: column; }
      .btn-footer { justify-content: center; }
    }
  `]
})
export class AdminMessageListComponent implements OnInit {
  messages: ContactMessage[] = [];
  filteredMessages: ContactMessage[] = [];
  paginatedMessages: ContactMessage[] = [];
  selectedMessage: ContactMessage | null = null;
  selectedType: string = 'all';
  selectedStatus: string = 'all';
  searchQuery: string = '';

  // Pagination
  currentPage = 1;
  pageSize = 10;
  totalItems = 0;
  totalPages = 0;

  // CV Viewer
  currentCvPage = 0;

  constructor(private contactService: ContactService, public translate: TranslateService) { }

  ngOnInit(): void {
    this.loadMessages();
  }

  loadMessages() {
    this.contactService.getAll().subscribe(msgs => {
      this.messages = msgs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      this.filterMessages();
    });
  }

  filterMessages() {
    let filtered = [...this.messages];

    // Filter by type
    if (this.selectedType !== 'all') {
      filtered = filtered.filter(m => m.messageType === this.selectedType);
    }

    // Filter by status
    if (this.selectedStatus !== 'all') {
      filtered = filtered.filter(m =>
        this.selectedStatus === 'read' ? m.isRead : !m.isRead
      );
    }

    // Filter by search query
    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(m =>
        m.name.toLowerCase().includes(query) ||
        m.email.toLowerCase().includes(query) ||
        m.message.toLowerCase().includes(query) ||
        (m.phone && m.phone.toLowerCase().includes(query))
      );
    }

    this.filteredMessages = filtered;
    this.updatePagination();
  }

  clearSearch() {
    this.searchQuery = '';
    this.filterMessages();
  }

  getUnreadCount(): number {
    return this.messages.filter(m => !m.isRead).length;
  }

  getJobApplicationsCount(): number {
    return this.messages.filter(m => m.messageType === 'job').length;
  }

  getContactMessagesCount(): number {
    return this.messages.filter(m => m.messageType === 'contact').length;
  }

  updatePagination() {
    this.totalItems = this.filteredMessages.length;
    this.totalPages = Math.ceil(this.totalItems / this.pageSize);
    if (this.currentPage > this.totalPages) this.currentPage = this.totalPages || 1;

    const start = (this.currentPage - 1) * this.pageSize;
    this.paginatedMessages = this.filteredMessages.slice(start, start + this.pageSize);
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

  viewMessage(msg: ContactMessage) {
    this.selectedMessage = msg;
    this.currentCvPage = 0; // Reset CV page when viewing new message

    // Generate CV images if page count > 0
    if (msg.cvPublicId && msg.cvPageCount && msg.cvPageCount > 0) {
      msg.cvImages = [];
      const baseUrl = msg.cvUrl?.split('/upload/')[0] + '/upload/';
      const path = msg.cvUrl?.split('/upload/')[1];

      for (let i = 1; i <= msg.cvPageCount; i++) {
        // Use pg_{n} transformation for PDF pages
        // We use .jpg extension for image delivery
        const imageUrl = `${baseUrl}pg_${i}/${msg.cvPublicId}.jpg`;
        msg.cvImages.push(imageUrl);
      }
    }

    if (!msg.isRead) {
      this.contactService.updateStatus(msg.id, { isRead: true, isReplied: msg.isReplied }).subscribe({
        next: () => {
          msg.isRead = true;
          this.loadMessages();
        }
      });
    }
  }

  toggleReadStatus(msg: ContactMessage) {
    const newStatus = !msg.isRead;
    this.contactService.updateStatus(msg.id, { isRead: newStatus, isReplied: msg.isReplied }).subscribe({
      next: () => {
        msg.isRead = newStatus;
        if (this.selectedMessage && this.selectedMessage.id === msg.id) {
          this.selectedMessage.isRead = newStatus;
        }
        this.loadMessages();
      }
    });
  }

  viewCV(url: string) {
    if (!url) return;
    window.open(url, '_blank');
  }

  downloadCV(url: string, name: string) {
    if (!url) return;
    const isCloudinary = url.includes('cloudinary.com');
    let finalUrl = url;
    if (isCloudinary) {
      // Add fl_attachment to force download
      finalUrl = url.replace('/upload/', '/upload/fl_attachment/');
    }
    const link = document.createElement('a');
    link.href = finalUrl;
    link.target = '_blank';
    link.download = `${name}_CV`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // CV Navigation Methods
  nextCvPage() {
    if (this.selectedMessage && this.currentCvPage < this.selectedMessage.cvImages!.length - 1) {
      this.currentCvPage++;
    }
  }

  previousCvPage() {
    if (this.currentCvPage > 0) {
      this.currentCvPage--;
    }
  }

  goToCvPage(index: number) {
    this.currentCvPage = index;
  }

  closeModal() {
    this.selectedMessage = null;
  }

  deleteMessage(id: number) {
    if (confirm(this.translate.instant('ADMIN.DELETE_MESSAGE_CONFIRM'))) {
      this.contactService.delete(id).subscribe(() => {
        this.loadMessages();
      });
    }
  }
}

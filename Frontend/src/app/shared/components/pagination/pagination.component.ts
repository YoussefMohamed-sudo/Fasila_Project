import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-pagination',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="pagination-container" *ngIf="totalPages > 1">
      <button class="btn-page" 
              [disabled]="currentPage === 1" 
              (click)="onPageChange(currentPage - 1)">
        &laquo;
      </button>

      <ng-container *ngFor="let page of pages">
        <button class="btn-page" 
                [class.active]="page === currentPage"
                *ngIf="page !== -1"
                (click)="onPageChange(page)">
          {{ page }}
        </button>
        <span class="dots" *ngIf="page === -1">...</span>
      </ng-container>

      <button class="btn-page" 
              [disabled]="currentPage === totalPages" 
              (click)="onPageChange(currentPage + 1)">
        &raquo;
      </button>

      <div class="pagination-info">
        Page {{ currentPage }} of {{ totalPages }} ({{ totalItems }} items)
      </div>
    </div>
  `,
    styles: [`
    .pagination-container {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      margin-top: 20px;
      flex-wrap: wrap;
    }

    .btn-page {
      min-width: 36px;
      height: 36px;
      padding: 0 10px;
      border-radius: 8px;
      border: 1px solid #edf2f0;
      background: #fff;
      color: #636e72;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s;

      &:hover:not(:disabled) {
        background: #f8faf9;
        border-color: #b2bec3;
      }

      &.active {
        background: #1a4d2e;
        color: #fff;
        border-color: #1a4d2e;
      }

      &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
    }

    .dots {
      color: #b2bec3;
      font-weight: 700;
      padding: 0 4px;
    }

    .pagination-info {
      margin-left: 15px;
      font-size: 0.85rem;
      color: #b2bec3;
    }
  `]
})
export class PaginationComponent implements OnChanges {
    @Input() currentPage: number = 1;
    @Input() totalItems: number = 0;
    @Input() itemsPerPage: number = 10;
    @Output() pageChanged = new EventEmitter<number>();

    totalPages: number = 0;
    pages: number[] = [];

    ngOnChanges(changes: SimpleChanges): void {
        this.calculatePages();
    }

    calculatePages() {
        this.totalPages = Math.ceil(this.totalItems / this.itemsPerPage);
        if (this.totalPages <= 1) {
            this.pages = [];
            return;
        }

        this.pages = [];

        // Logic to show limited pages with ellipsis
        const maxVisibleButtons = 5; // e.g., 1 ... 4 5 6 ... 10

        if (this.totalPages <= maxVisibleButtons + 2) {
            for (let i = 1; i <= this.totalPages; i++) {
                this.pages.push(i);
            }
        } else {
            // Always show first and last
            // Show current, prev, next

            this.pages.push(1);

            let start = Math.max(2, this.currentPage - 1);
            let end = Math.min(this.totalPages - 1, this.currentPage + 1);

            if (this.currentPage <= 3) {
                end = Math.max(end, 4);
            }
            if (this.currentPage >= this.totalPages - 2) {
                start = Math.min(start, this.totalPages - 3);
            }

            if (start > 2) {
                this.pages.push(-1); // -1 represents ellipsis
            }

            for (let i = start; i <= end; i++) {
                this.pages.push(i);
            }

            if (end < this.totalPages - 1) {
                this.pages.push(-1);
            }

            this.pages.push(this.totalPages);
        }
    }

    onPageChange(page: number) {
        if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
            this.pageChanged.emit(page);
        }
    }
}

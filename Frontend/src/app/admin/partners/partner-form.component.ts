import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { PartnerService } from '../../core/services/partner.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-admin-partner-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule, TranslateModule],
  template: `
    <div class="admin-container">
      <header class="admin-header">
        <div class="header-text">
          <h1>{{ isEditMode ? ('ADMIN.EDIT_PARTNER' | translate) : ('ADMIN.ADD_NEW_PARTNER_TITLE' | translate) }}</h1>
          <p>{{ isEditMode ? ('ADMIN.UPDATE_PARTNER_INFO' | translate) : ('ADMIN.FILL_PARTNER_DETAILS' | translate) }}</p>
        </div>
        <button class="btn btn-outline" routerLink="/admin/partners">{{ 'ADMIN.CANCEL' | translate }}</button>
      </header>

      <div class="card glass animate-slide-up">
        <form [formGroup]="partnerForm" (ngSubmit)="onSubmit()" class="partner-form">
          <div class="form-grid">
            <div class="form-main">
              <!-- Language Tabs -->
              <div class="form-tabs">
                <button 
                  type="button" 
                  class="tab-btn" 
                  [class.active]="activeTab === 'ar'" 
                  (click)="activeTab = 'ar'"
                >
                  <span>المحتوى العربي</span>
                </button>
                <button 
                  type="button" 
                  class="tab-btn" 
                  [class.active]="activeTab === 'en'" 
                  (click)="activeTab = 'en'"
                >
                  <span>English Content</span>
                </button>
              </div>

              <!-- Arabic Content -->
              <div class="tab-content" *ngIf="activeTab === 'ar'">
                <div class="form-group">
                  <label>{{ 'ADMIN.NAME' | translate }} (Ar)</label>
                  <input type="text" formControlName="nameAr" [placeholder]="'ADMIN.ENTER_PARTNER_NAME' | translate" dir="rtl">
                  <div class="error" *ngIf="partnerForm.get('nameAr')?.touched && partnerForm.get('nameAr')?.invalid">
                    {{ 'ADMIN.NAME_REQUIRED' | translate }}
                  </div>
                </div>
              </div>

              <!-- English Content -->
              <div class="tab-content" *ngIf="activeTab === 'en'">
                <div class="form-group">
                  <label>{{ 'ADMIN.NAME' | translate }} (En)</label>
                  <input type="text" formControlName="nameEn" [placeholder]="'ADMIN.ENTER_PARTNER_NAME' | translate" dir="ltr">
                  <div class="error" *ngIf="partnerForm.get('nameEn')?.touched && partnerForm.get('nameEn')?.invalid">
                    {{ 'ADMIN.NAME_REQUIRED' | translate }}
                  </div>
                </div>
              </div>

              <div class="form-group">
                <label>{{ 'ADMIN.WEBSITE_URL' | translate }}</label>
                <input type="text" formControlName="websiteUrl" [placeholder]="'ADMIN.ENTER_WEBSITE_URL' | translate">
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label>{{ 'ADMIN.DISPLAY_ORDER' | translate }}</label>
                  <input type="number" formControlName="displayOrder">
                </div>
              </div>
            </div>

            <div class="form-sidebar">
              <div class="form-group">
                <label>{{ 'ADMIN.LOGO' | translate }}</label>
                <div class="image-upload-box" (click)="fileInput.click()">
                  <img *ngIf="logoUrl" [src]="logoUrl" class="preview-img img-contain">
                  <div *ngIf="!logoUrl" class="upload-placeholder">
                    <span class="icon">📸</span>
                    <p>{{ 'ADMIN.CLICK_TO_UPLOAD' | translate }}</p>
                  </div>
                  <input #fileInput type="file" (change)="onFileSelected($event)" hidden accept="image/*">
                </div>
                <div class="error" *ngIf="!logoUrl && partnerForm.touched">
                  {{ 'ADMIN.LOGO_REQUIRED' | translate }}
                </div>
              </div>

              <div class="form-group checkbox-group">
                <label class="checkbox-label">
                  <input type="checkbox" formControlName="isActive">
                  {{ 'ADMIN.IS_ACTIVE' | translate }}
                </label>
              </div>

              <button type="submit" class="btn btn-primary btn-block" [disabled]="partnerForm.invalid || isUploading || isSubmittingPartner || !logoUrl">
                {{ isEditMode ? ('ADMIN.UPDATE_PARTNER' | translate) : ('ADMIN.CREATE_PARTNER' | translate) }}
              </button>
              <div class="error-message" *ngIf="errorMessage">{{ errorMessage }}</div>
            </div>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .admin-container { padding: 20px; }
    .admin-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 30px;
      h1 { margin: 0; font-size: 2rem; }
      p { color: var(--text-light); margin: 5px 0 0; }
    }
    .partner-form { padding: 20px; }
    .form-grid { display: grid; grid-template-columns: 2fr 1fr; gap: 40px; }
    .form-group {
      margin-bottom: 20px;
      label { display: block; margin-bottom: 8px; font-weight: 700; color: var(--primary-dark); }
      input[type="text"], input[type="number"], textarea, select {
        width: 100%; padding: 12px; border: 1px solid #e2e8f0; border-radius: 10px; background: #f8fafc;
        &:focus { outline: none; border-color: var(--primary-color); background: white; }
      }
    }
    .image-upload-box {
      border: 2px dashed #e2e8f0; border-radius: 15px; height: 200px; display: flex; align-items: center;
      justify-content: center; cursor: pointer; overflow: hidden; transition: var(--transition);
      background: #f8fafc;
      &:hover { border-color: var(--primary-color); background: rgba(46, 125, 50, 0.05); }
      .preview-img { width: 100%; height: 100%; object-fit: contain; padding: 10px; }
      .upload-placeholder { text-align: center; color: var(--text-light); .icon { font-size: 2rem; } }
    }
    .checkbox-group {
      display: flex; flex-direction: column; gap: 10px;
      .checkbox-label { display: flex; align-items: center; gap: 10px; font-weight: 600; cursor: pointer; }
    }
    .btn-block { width: 100%; padding: 15px; margin-top: 20px; }
    .error { color: #ef4444; font-size: 0.85rem; margin-top: 5px; }
    .error-message { color: #ef4444; margin-top: 15px; font-weight: 600; text-align: center; }

    .form-tabs {
      display: flex;
      gap: 10px;
      margin-bottom: 30px;
      padding-bottom: 15px;
      border-bottom: 1px solid #e2e8f0;

      .tab-btn {
        padding: 10px 20px;
        border: none;
        background: transparent;
        color: var(--text-light);
        font-weight: 600;
        cursor: pointer;
        border-radius: 8px;
        transition: all 0.3s ease;

        &:hover {
          background: #f1f5f9;
        }

        &.active {
          background: var(--admin-primary, #2e7d32);
          color: white;
        }
      }
    }
    @media (max-width: 992px) { .form-grid { grid-template-columns: 1fr; } }
  `]
})
export class AdminPartnerFormComponent implements OnInit {
  partnerForm: FormGroup;
  isEditMode = false;
  partnerId: number | null = null;
  logoUrl: string = '';
  isUploading = false;
  isSubmittingPartner = false;
  errorMessage = '';
  activeTab: 'ar' | 'en' = 'ar';

  constructor(
    private fb: FormBuilder,
    private partnerService: PartnerService,
    private route: ActivatedRoute,
    private router: Router,
    private translate: TranslateService
  ) {
    this.partnerForm = this.fb.group({
      nameAr: ['', Validators.required],
      nameEn: ['', Validators.required],
      websiteUrl: [''],
      displayOrder: [0],
      isActive: [true]
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.partnerId = +id;
      this.partnerService.getById(this.partnerId).subscribe(partner => {
        this.partnerForm.patchValue(partner);
        this.logoUrl = partner.logoUrl;
      });
    }
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.isUploading = true;
      this.partnerService.uploadLogo(file).subscribe({
        next: (res) => {
          this.logoUrl = res.url;
          this.isUploading = false;
        },
        error: (err) => {
          console.error('Upload failed', err);
          this.isUploading = false;
          this.errorMessage = this.translate.instant('ADMIN.IMAGE_UPLOAD_FAILED');
        }
      });
    }
  }

  onSubmit() {
    if (this.partnerForm.invalid || !this.logoUrl) return;

    this.isSubmittingPartner = true;
    this.errorMessage = '';

    const partnerData = {
      ...this.partnerForm.value,
      logoUrl: this.logoUrl
    };

    const request = this.isEditMode && this.partnerId
      ? this.partnerService.update(this.partnerId, partnerData)
      : this.partnerService.create(partnerData);

    request.subscribe({
      next: () => {
        this.router.navigate(['/admin/partners']);
      },
      error: (err) => {
        console.error('Error saving partner:', err);
        this.errorMessage = err.error?.message || err.message || 'Failed to save partner.';
        this.isSubmittingPartner = false;
      }
    });
  }
}

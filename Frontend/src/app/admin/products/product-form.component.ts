import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ProductService } from '../../core/services/product.service';
import { CategoryService } from '../../services/category.service';
import { Category, CategoryType } from '../../models';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-admin-product-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule, TranslateModule],
  template: `
    <div class="admin-form-page">
      <header class="admin-header-v2">
        <div class="header-content">
          <div class="back-link" routerLink="/admin/products">
            <i class="fas fa-arrow-left"></i>
            <span>{{ 'ADMIN.BACK_TO_LIST' | translate }}</span>
          </div>
          <h1>{{ isEditMode ? ('ADMIN.EDIT_PRODUCT' | translate) : ('ADMIN.ADD_NEW_PRODUCT_TITLE' | translate) }}</h1>
          <p class="subtitle">{{ isEditMode ? ('ADMIN.UPDATE_PRODUCT_INFO' | translate) : ('ADMIN.FILL_DETAILS' | translate) }}</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-outline-v2" routerLink="/admin/products">{{ 'ADMIN.CANCEL' | translate }}</button>
          <button type="submit" form="productForm" class="btn btn-primary-v2" [disabled]="productForm.invalid || isUploading || isSubmitting">
            <i class="fas" [class.fa-save]="!isSubmitting" [class.fa-spinner]="isSubmitting" [class.fa-spin]="isSubmitting"></i>
            {{ isEditMode ? ('ADMIN.UPDATE_PRODUCT' | translate) : ('ADMIN.CREATE_PRODUCT' | translate) }}
          </button>
        </div>
      </header>

      <form [formGroup]="productForm" id="productForm" (ngSubmit)="onSubmit()" class="premium-form-grid">
        <!-- Main Content Column -->
        <div class="form-column-main">
          <!-- Language Tabs -->
          <div class="form-tabs-premium animate-fade-in">
            <button type="button" class="tab-btn-v2" [class.active]="activeTab === 'ar'" (click)="activeTab = 'ar'">
              <img src="assets/images/flags/sa.png" alt="AR" class="tab-flag">
              <span>{{ 'Arabic Content' }}</span>
            </button>
            <button type="button" class="tab-btn-v2" [class.active]="activeTab === 'en'" (click)="activeTab = 'en'">
              <img src="assets/images/flags/us.png" alt="EN" class="tab-flag">
              <span>{{ 'English Content' }}</span>
            </button>
          </div>

          <!-- Section: Basic Information -->
          <section class="form-card glass animate-fade-in">
            <div class="card-header">
              <i class="fas fa-info-circle"></i>
              <h3>{{ 'ADMIN.PRODUCT_INFO' | translate }} ({{ activeTab === 'ar' ? 'Arabic' : 'English' }})</h3>
            </div>
            
            <div class="card-body">
              <!-- Arabic Basic Info -->
              <div *ngIf="activeTab === 'ar'" animate="fade-in">
                <div class="form-group-v3">
                  <label>{{ 'ADMIN.PRODUCT_NAME' | translate }} <span class="required">*</span></label>
                  <div class="input-wrapper">
                    <i class="fas fa-tag"></i>
                    <input type="text" formControlName="nameAr" [placeholder]="'ADMIN.ENTER_PRODUCT_NAME_AR' | translate" dir="rtl">
                  </div>
                  <div class="error-v3" *ngIf="productForm.get('nameAr')?.touched && productForm.get('nameAr')?.invalid">
                    {{ 'ADMIN.NAME_REQUIRED' | translate }}
                  </div>
                </div>

                <div class="form-group-v3">
                  <label>{{ 'ADMIN.DESCRIPTION' | translate }}</label>
                  <div class="input-wrapper align-start">
                    <i class="fas fa-align-right mt-3"></i>
                    <textarea formControlName="descriptionAr" rows="5" [placeholder]="'ADMIN.ENTER_DESCRIPTION_AR' | translate" dir="rtl"></textarea>
                  </div>
                </div>

                <div class="form-group-v3">
                  <label>{{ 'ADMIN.USAGE_INSTRUCTIONS' | translate }}</label>
                  <div class="input-wrapper align-start">
                    <i class="fas fa-hand-holding-seedling mt-3"></i>
                    <textarea formControlName="usageInstructionsAr" rows="3" [placeholder]="'ADMIN.USAGE_PLACEHOLDER_AR' | translate" dir="rtl"></textarea>
                  </div>
                </div>
              </div>

              <!-- English Basic Info -->
              <div *ngIf="activeTab === 'en'" animate="fade-in">
                <div class="form-group-v3">
                  <label>{{ 'ADMIN.PRODUCT_NAME' | translate }} <span class="required">*</span></label>
                  <div class="input-wrapper">
                    <i class="fas fa-tag"></i>
                    <input type="text" formControlName="nameEn" [placeholder]="'ADMIN.ENTER_PRODUCT_NAME_EN' | translate" dir="ltr">
                  </div>
                  <div class="error-v3" *ngIf="productForm.get('nameEn')?.touched && productForm.get('nameEn')?.invalid">
                    {{ 'ADMIN.NAME_REQUIRED' | translate }}
                  </div>
                </div>

                <div class="form-group-v3">
                  <label>{{ 'ADMIN.DESCRIPTION' | translate }}</label>
                  <div class="input-wrapper align-start">
                    <i class="fas fa-align-left mt-3"></i>
                    <textarea formControlName="descriptionEn" rows="5" [placeholder]="'ADMIN.ENTER_DESCRIPTION_EN' | translate" dir="ltr"></textarea>
                  </div>
                </div>

                <div class="form-group-v3">
                  <label>{{ 'ADMIN.USAGE_INSTRUCTIONS' | translate }}</label>
                  <div class="input-wrapper align-start">
                    <i class="fas fa-hand-holding-seedling mt-3"></i>
                    <textarea formControlName="usageInstructionsEn" rows="3" [placeholder]="'ADMIN.USAGE_PLACEHOLDER_EN' | translate" dir="ltr"></textarea>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <!-- Section: Specifications -->
          <section class="form-card glass animate-fade-in-delayed">
            <div class="card-header flex-between">
              <div class="title-with-icon">
                <i class="fas fa-microscope"></i>
                <h3>{{ 'ADMIN.PRODUCT_SPECS' | translate }} ({{ activeTab === 'ar' ? 'Arabic' : 'English' }})</h3>
              </div>
              <button type="button" class="btn-add-spec" (click)="addSpecification()">
                <i class="fas fa-plus-circle"></i> {{ 'ADMIN.ADD_SPEC' | translate }}
              </button>
            </div>
            
            <div class="card-body">
              <div formArrayName="productSpecifications" class="spec-list-v3">
                <div *ngIf="productSpecifications.length === 0" class="empty-specs">
                  <i class="fas fa-flask"></i>
                  <p>{{ 'ADMIN.SPEC_LIST_EMPTY' | translate }}</p>
                </div>

                <div *ngFor="let spec of productSpecifications.controls; let i=index" [formGroupName]="i" class="spec-card-v3">
                  <div class="spec-card-header">
                    <span class="spec-number">#{{ i + 1 }}</span>
                    <button type="button" class="btn-remove-spec" (click)="removeSpecification(i)">
                      <i class="fas fa-trash-alt"></i>
                    </button>
                  </div>
                  
                  <div class="spec-card-grid">
                    <div class="spec-main-info">
                      <!-- Arabic Spec Fields -->
                      <div *ngIf="activeTab === 'ar'" animate="fade-in">
                        <div class="form-group-v3">
                          <label>{{ 'ADMIN.SPEC_TITLE' | translate }} (Ar) <span class="required">*</span></label>
                          <div class="input-wrapper">
                            <i class="fas fa-heading"></i>
                            <input type="text" formControlName="nameAr" [placeholder]="'ADMIN.SPEC_NAME_PLACEHOLDER_AR' | translate" dir="rtl">
                          </div>
                        </div>
                        <div class="form-group-v3">
                          <label>{{ 'ADMIN.SPEC_CONTENT' | translate }} (Ar) <span class="required">*</span></label>
                          <div class="input-wrapper align-start">
                            <i class="fas fa-paragraph mt-3"></i>
                            <textarea formControlName="valueAr" rows="2" [placeholder]="'ADMIN.SPEC_VALUE_PLACEHOLDER_AR' | translate" dir="rtl"></textarea>
                          </div>
                        </div>
                      </div>

                      <!-- English Spec Fields -->
                      <div *ngIf="activeTab === 'en'" animate="fade-in">
                        <div class="form-group-v3">
                          <label>{{ 'ADMIN.SPEC_TITLE' | translate }} (En) <span class="required">*</span></label>
                          <div class="input-wrapper">
                            <i class="fas fa-heading"></i>
                            <input type="text" formControlName="nameEn" [placeholder]="'ADMIN.SPEC_NAME_PLACEHOLDER_EN' | translate" dir="ltr">
                          </div>
                        </div>
                        <div class="form-group-v3">
                          <label>{{ 'ADMIN.SPEC_CONTENT' | translate }} (En) <span class="required">*</span></label>
                          <div class="input-wrapper align-start">
                            <i class="fas fa-paragraph mt-3"></i>
                            <textarea formControlName="valueEn" rows="2" [placeholder]="'ADMIN.SPEC_VALUE_PLACEHOLDER_EN' | translate" dir="ltr"></textarea>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div class="spec-icon-picker-area">
                      <label>{{ 'ADMIN.SPEC_ICON_SELECT' | translate }}</label>
                      <div class="icon-grid-picker">
                        <div *ngFor="let icon of availableIcons" 
                             class="icon-option" 
                             [class.active]="spec.get('icon')?.value === icon"
                             (click)="spec.get('icon')?.setValue(icon)">
                          <i [class]="icon"></i>
                        </div>
                      </div>
                      <div class="manual-icon-input mt-3">
                        <input type="text" formControlName="icon" [placeholder]="'ADMIN.SPEC_ICON_PLACEHOLDER' | translate">
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        <!-- Sidebar Column -->
        <div class="form-column-sidebar">
          <!-- Section: Category -->
          <section class="form-card glass animate-fade-in">
            <div class="card-header">
              <i class="fas fa-folder-tree"></i>
              <h3>{{ 'ADMIN.CATEGORY' | translate }}</h3>
            </div>
            <div class="card-body">
              <div class="form-group-v3 no-margin">
                <select formControlName="categoryId">
                  <option [ngValue]="null">{{ 'ADMIN.SELECT_CATEGORY' | translate }}</option>
                  <option *ngFor="let cat of categories" [ngValue]="cat.id">
                    {{ translate.currentLang === 'ar' ? cat.nameAr : cat.nameEn }}
                  </option>
                </select>
              </div>
            </div>
          </section>

          <!-- Section: Pricing & Inventory -->
          <section class="form-card glass animate-fade-in-delayed">
            <div class="card-header">
              <i class="fas fa-coins"></i>
              <h3>{{ 'ADMIN.PRICING_INVENTORY' | translate }}</h3>
            </div>
            <div class="card-body">
              <div class="form-group-v3">
                <label>{{ 'ADMIN.PRICE' | translate }} <span class="required">*</span></label>
                <div class="input-wrapper">
                  <i class="fas fa-dollar-sign"></i>
                  <input type="number" formControlName="price" [placeholder]="'ADMIN.ENTER_PRICE' | translate" step="0.01">
                </div>
              </div>

              <div class="form-group-v3 no-margin">
                <label>{{ 'ADMIN.STOCK_QUANTITY' | translate }} <span class="required">*</span></label>
                <div class="input-wrapper">
                  <i class="fas fa-cubes"></i>
                  <input type="number" formControlName="stockQuantity" [placeholder]="'ADMIN.ENTER_STOCK_QUANTITY' | translate">
                </div>
              </div>
            </div>
          </section>

          <!-- Section: Visibility -->
          <section class="form-card glass animate-fade-in-delayed">
            <div class="card-header">
              <i class="fas fa-eye"></i>
              <h3>{{ 'ADMIN.PRODUCT_STATUS' | translate }}</h3>
            </div>
            <div class="card-body">
              <div class="status-toggles">
                <label class="toggle-control">
                  <div class="toggle-text">
                    <strong>{{ 'ADMIN.IS_ACTIVE' | translate }}</strong>
                    <p>{{ 'ADMIN.IS_ACTIVE_DESC' | translate }}</p>
                  </div>
                  <input type="checkbox" formControlName="isActive">
                  <span class="control"></span>
                </label>

                <label class="toggle-control">
                  <div class="toggle-text">
                    <strong>{{ 'ADMIN.IS_FEATURED' | translate }}</strong>
                    <p>{{ 'ADMIN.IS_FEATURED_DESC' | translate }}</p>
                  </div>
                  <input type="checkbox" formControlName="isFeatured">
                  <span class="control"></span>
                </label>
              </div>
            </div>
          </section>

          <!-- Section: Media -->
          <section class="form-card glass animate-fade-in-delayed-2">
            <div class="card-header">
              <i class="fas fa-images"></i>
              <h3>{{ 'ADMIN.PRODUCT_MEDIA' | translate }}</h3>
            </div>
            <div class="card-body">
              <label class="media-label">{{ 'ADMIN.MAIN_IMAGE' | translate }}</label>
              <div class="premium-upload-box" [class.has-image]="imageUrl" (click)="fileInput.click()">
                <img *ngIf="imageUrl" [src]="imageUrl" class="preview-img">
                <div class="upload-overlay">
                  <i class="fas fa-cloud-upload-alt"></i>
                  <span>{{ imageUrl ? ('ADMIN.CHANGE_IMAGE' | translate) : ('ADMIN.UPLOAD_IMAGE' | translate) }}</span>
                </div>
                <input #fileInput type="file" (change)="onFileSelected($event)" hidden accept="image/*">
              </div>

              <div class="additional-media-section mt-4">
                <label class="media-label">{{ 'ADMIN.ADDITIONAL_IMAGES' | translate }}</label>
                <div class="additional-grid-v3">
                  <div *ngFor="let img of productImages.controls; let i=index" class="add-img-card">
                    <img [src]="img.get('imageUrl')?.value">
                    <button type="button" class="btn-del-img" (click)="removeAdditionalImage(i)">
                      <i class="fas fa-times"></i>
                    </button>
                  </div>
                  <div class="add-more-box" (click)="additionalFileInput.click()">
                    <i class="fas fa-plus"></i>
                    <input #additionalFileInput type="file" (change)="onFileSelected($event, false)" hidden accept="image/*">
                  </div>
                </div>
              </div>
            </div>
          </section>

          <div class="error-message animate-shake" *ngIf="errorMessage">
            <i class="fas fa-exclamation-triangle"></i>
            {{ errorMessage }}
          </div>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .admin-form-page {
      padding: 40px;
      max-width: 1400px;
      margin: 0 auto;
      background: #fdfdfd;
      min-height: 100vh;
    }

    .admin-header-v2 {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      margin-bottom: 40px;
      padding-bottom: 20px;
      border-bottom: 2px solid #f1f5f9;

      .back-link {
        display: flex; align-items: center; gap: 8px; color: var(--primary-color);
        font-weight: 700; font-size: 0.9rem; cursor: pointer; margin-bottom: 15px;
        transition: transform 0.3s;
        &:hover { transform: translateX(-5px); }
      }

      h1 { margin: 0; font-size: 2.5rem; font-weight: 900; color: var(--primary-dark); letter-spacing: -1px; }
      .subtitle { color: #64748b; margin: 5px 0 0; font-size: 1.1rem; }

      .header-actions { display: flex; gap: 15px; }
    }

    .premium-form-grid {
      display: grid;
      grid-template-columns: 1fr 400px;
      gap: 30px;
      align-items: start;
    }

    .form-tabs-premium {
      display: flex;
      gap: 15px;
      margin-bottom: 30px;
      padding: 10px;
      background: #f1f5f9;
      border-radius: 20px;
      width: fit-content;

      .tab-btn-v2 {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 12px 24px;
        border: none;
        background: transparent;
        color: #64748b;
        font-weight: 700;
        cursor: pointer;
        border-radius: 14px;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

        &:hover { background: #e2e8f0; color: var(--primary-dark); }
        &.active { background: white; color: var(--primary-color); box-shadow: 0 4px 12px rgba(0,0,0,0.05); }

        .tab-flag { width: 22px; height: 22px; border-radius: 50%; object-fit: cover; border: 2px solid #fff; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
      }
    }

    .form-card {
      background: white;
      border-radius: 28px;
      margin-bottom: 30px;
      border: 1px solid #f1f5f9;
      box-shadow: 0 10px 25px rgba(0,0,0,0.02);
      overflow: hidden;
      
      .card-header {
        padding: 24px 30px;
        border-bottom: 1px solid #f1f5f9;
        display: flex;
        align-items: center;
        gap: 15px;
        background: rgba(248, 250, 252, 0.5);

        i { font-size: 1.25rem; color: var(--primary-color); }
        h3 { margin: 0; font-size: 1.25rem; font-weight: 800; color: var(--primary-dark); }
        
        &.flex-between { justify-content: space-between; }
        .title-with-icon { display: flex; align-items: center; gap: 12px; }
      }

      .card-body { padding: 30px; }
    }

    .form-group-v3 {
      margin-bottom: 25px;
      &:last-child { margin-bottom: 0; }
      &.no-margin { margin-bottom: 0; }

      label { 
        display: block; margin-bottom: 10px; font-weight: 800; 
        color: var(--primary-dark); font-size: 0.95rem; text-transform: uppercase; letter-spacing: 0.5px;
      }

      .input-wrapper {
        position: relative;
        display: flex;
        align-items: center;
        background: #f8fafc;
        border: 2px solid #f1f5f9;
        border-radius: 16px;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        overflow: hidden;

        &.align-start { align-items: flex-start; }
        
        i { padding: 0 20px; color: #94a3b8; font-size: 1.1rem; }
        .mt-3 { margin-top: 15px; }

        input, textarea, select {
          flex: 1;
          background: transparent;
          border: none;
          padding: 15px 20px 15px 0;
          font-size: 1rem;
          font-weight: 600;
          color: var(--primary-dark);
          &:focus { outline: none; }
          &::placeholder { color: #cbd5e1; font-weight: 500; }
        }
        
        textarea { padding-left: 0; }

        &:focus-within {
          border-color: var(--primary-color);
          background: white;
          box-shadow: 0 10px 20px rgba(46, 125, 50, 0.05);
          i { color: var(--primary-color); }
        }
      }

      select {
        width: 100%; padding: 15px 20px; border: 2px solid #f1f5f9; 
        border-radius: 16px; background: #f8fafc; font-weight: 600; color: var(--primary-dark);
        &:focus { outline: none; border-color: var(--primary-color); background: white; }
      }
    }

    .icon-grid-picker {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(45px, 1fr));
      gap: 10px;
      margin-top: 10px;
      .icon-option {
        width: 45px; height: 45px;
        display: flex; align-items: center; justify-content: center;
        background: white; border: 2px solid #f1f5f9;
        border-radius: 12px; cursor: pointer; transition: all 0.2s;
        font-size: 1.1rem; color: #64748b;
        &:hover { border-color: var(--primary-color); color: var(--primary-color); transform: translateY(-2px); }
        &.active { background: var(--primary-color); border-color: var(--primary-color); color: white; transform: scale(1.1); box-shadow: 0 5px 15px rgba(46, 125, 50, 0.3); }
      }
    }

    .spec-card-v3 {
      background: #f8fafc; border-radius: 20px; padding: 25px; margin-bottom: 20px;
      border: 1px solid #f1f5f9; transition: all 0.3s;
      position: relative;
      
      &:hover { border-color: var(--primary-color); transform: translateY(-3px); box-shadow: 0 10px 20px rgba(0,0,0,0.03); }

      .spec-card-header {
        display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;
        .spec-number { font-weight: 900; color: var(--primary-color); font-size: 1.1rem; }
      }

      .spec-card-grid { display: grid; grid-template-columns: 1fr 220px; gap: 30px; }
      
      @media (max-width: 768px) {
        .spec-card-grid { grid-template-columns: 1fr; }
      }
    }

    .btn-remove-spec { 
      background: #fee2e2; color: #ef4444; border: none; width: 35px; height: 35px; 
      border-radius: 10px; cursor: pointer; display: flex; align-items: center; justify-content: center;
      transition: all 0.2s; &:hover { background: #fecaca; transform: scale(1.1); }
    }

    .btn-add-spec {
      background: var(--primary-soft); color: var(--primary-color); border: none;
      padding: 10px 20px; border-radius: 12px; font-weight: 800; cursor: pointer;
      display: flex; align-items: center; gap: 8px; transition: all 0.3s;
      &:hover { background: var(--primary-color); color: white; }
    }

    .media-label { display: block; margin: 20px 0 10px; font-weight: 800; color: #475569; font-size: 0.85rem; text-transform: uppercase; }
    
    .premium-upload-box {
      height: 250px; background: #f8fafc; border: 3px dashed #e2e8f0; border-radius: 24px;
      position: relative; cursor: pointer; overflow: hidden; transition: all 0.3s;
      display: flex; align-items: center; justify-content: center;
      
      .preview-img { width: 100%; height: 100%; object-fit: cover; }
      .upload-overlay {
        position: absolute; top: 0; left: 0; width: 100%; height: 100%;
        background: rgba(0,0,0,0.4); backdrop-filter: blur(4px);
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        color: white; gap: 15px; opacity: 0; transition: all 0.3s;
        i { font-size: 2.5rem; }
        span { font-weight: 800; font-size: 1.1rem; }
      }
      
      &:hover {
        border-color: var(--primary-color);
        .upload-overlay { opacity: 1; }
      }
      
      &:not(.has-image) .upload-overlay { opacity: 1; background: transparent; backdrop-filter: none; color: #94a3b8; }
    }

    .additional-grid-v3 {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(70px, 1fr)); gap: 12px;
      .add-img-card {
        aspect-ratio: 1; border-radius: 12px; overflow: hidden; position: relative; border: 1px solid #f1f5f9;
        img { width: 100%; height: 100%; object-fit: cover; }
        .btn-del-img {
          position: absolute; top: 4px; right: 4px; width: 20px; height: 20px;
          background: rgba(239, 68, 68, 0.9); color: white; border: none; border-radius: 50%;
          display: flex; align-items: center; justify-content: center; font-size: 0.7rem; cursor: pointer;
        }
      }
      .add-more-box {
        aspect-ratio: 1; background: #f8fafc; border: 2px dashed #cbd5e1; border-radius: 12px;
        display: flex; align-items: center; justify-content: center; color: #94a3b8; cursor: pointer;
        transition: all 0.3s; &:hover { border-color: var(--primary-color); color: var(--primary-color); }
      }
    }

    .status-toggles { display: flex; flex-direction: column; gap: 20px; }
    .toggle-control {
      display: flex; align-items: center; justify-content: space-between; cursor: pointer;
      .toggle-text {
        strong { display: block; color: var(--primary-dark); font-size: 1rem; margin-bottom: 2px; }
        p { margin: 0; font-size: 0.8rem; color: #64748b; line-height: 1.4; }
      }
      input { display: none; }
      .control {
        width: 50px; height: 28px; background: #e2e8f0; border-radius: 50px; position: relative; transition: all 0.3s;
        &::after { content: ''; position: absolute; top: 4px; left: 4px; width: 20px; height: 20px; background: white; border-radius: 50%; transition: all 0.3s; }
      }
      input:checked + .control { background: var(--primary-color); &::after { left: 26px; } }
    }

    .btn-primary-v2 {
      padding: 12px 30px; background: var(--primary-color); color: white; border: none;
      border-radius: 14px; font-weight: 800; display: flex; align-items: center; gap: 10px;
      box-shadow: 0 10px 20px rgba(46, 125, 50, 0.2); transition: all 0.3s;
      cursor: pointer;
      &:hover { transform: translateY(-2px); box-shadow: 0 15px 30px rgba(46, 125, 50, 0.3); }
      &:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
    }

    .btn-outline-v2 {
      padding: 12px 30px; background: transparent; border: 2px solid #e2e8f0; border-radius: 14px;
      color: #64748b; font-weight: 800; cursor: pointer; transition: all 0.3s;
      &:hover { background: #f8fafc; border-color: #cbd5e1; color: var(--primary-dark); }
    }

    .empty-specs {
      text-align: center; padding: 40px; color: #94a3b8;
      i { font-size: 3rem; margin-bottom: 15px; opacity: 0.3; }
      p { font-weight: 700; margin: 0; text-transform: uppercase; letter-spacing: 1px; }
    }

    .error-message {
      background: #fef2f2; color: #ef4444; padding: 20px; border-radius: 16px;
      font-weight: 700; margin-top: 20px; border-left: 5px solid #ef4444;
      display: flex; align-items: center; gap: 12px;
    }

    @media (max-width: 992px) {
      .premium-form-grid { grid-template-columns: 1fr; }
      .admin-header-v2 { flex-direction: column; align-items: flex-start; gap: 20px; .header-actions { width: 100%; .btn { flex: 1; } } }
    }
    
    [dir="rtl"] {
      .admin-header-v2 .back-link i { transform: rotate(180deg); }
      .header-v3 i { margin-left: 20px; margin-right: 0; }
      .status-toggles .toggle-control input:checked + .control::after { left: auto; right: 26px; }
      .status-toggles .toggle-control .control::after { left: auto; right: 4px; }
    }
  `]
})
export class AdminProductFormComponent implements OnInit {
  productForm: FormGroup;
  categories: Category[] = [];
  isEditMode = false;
  productId: number | null = null;
  imageUrl: string | null = null;
  isUploading = false;
  isSubmitting = false;
  errorMessage = '';
  activeTab: 'ar' | 'en' = 'ar';

  availableIcons = [
    'fas fa-leaf',
    'fas fa-flask',
    'fas fa-weight-hanging',
    'fas fa-vial',
    'fas fa-globe-africa',
    'fas fa-clock',
    'fas fa-warehouse',
    'fas fa-hand-holding-seedling',
    'fas fa-shield-virus',
    'fas fa-temperature-high',
    'fas fa-droplet',
    'fas fa-atom',
    'fas fa-bug-slash',
    'fas fa-seedling',
    'fas fa-box-open'
  ];

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private categoryService: CategoryService,
    private route: ActivatedRoute,
    private router: Router,
    public translate: TranslateService
  ) {
    this.productForm = this.fb.group({
      nameAr: ['', Validators.required],
      nameEn: ['', Validators.required],
      descriptionAr: [''],
      descriptionEn: [''],
      usageInstructionsAr: [''],
      usageInstructionsEn: [''],
      categoryId: [null, Validators.required],
      imageUrl: [''],
      isActive: [true],
      isFeatured: [false],
      price: [0, [Validators.required, Validators.min(0)]],
      stockQuantity: [0, [Validators.required, Validators.min(0)]],
      productSpecifications: this.fb.array([]),
      productImages: this.fb.array([])
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.params['id'];
    this.loadCategories();
    if (id) {
      this.isEditMode = true;
      this.productId = +id;
      this.loadProduct(this.productId);
    }
  }

  get productSpecifications(): FormArray {
    return this.productForm.get('productSpecifications') as FormArray;
  }

  get productImages(): FormArray {
    return this.productForm.get('productImages') as FormArray;
  }

  loadCategories(): void {
    this.categoryService.getAll(CategoryType.Product).subscribe(cats => {
      this.categories = cats;
    });
  }

  loadProduct(id: number): void {
    this.productService.getById(id).subscribe(product => {
      this.productForm.patchValue({
        nameAr: product.nameAr,
        nameEn: product.nameEn,
        descriptionAr: product.descriptionAr,
        descriptionEn: product.descriptionEn,
        usageInstructionsAr: product.usageInstructionsAr,
        usageInstructionsEn: product.usageInstructionsEn,
        categoryId: product.categoryId,
        imageUrl: product.imageUrl,
        isActive: product.isActive,
        isFeatured: product.isFeatured,
        price: product.price,
        stockQuantity: product.stockQuantity
      });
      this.imageUrl = product.imageUrl;

      this.productSpecifications.clear();
      product.productSpecifications.forEach(spec => {
        this.productSpecifications.push(this.fb.group({
          nameAr: [spec.nameAr, Validators.required],
          nameEn: [spec.nameEn, Validators.required],
          valueAr: [spec.valueAr, Validators.required],
          valueEn: [spec.valueEn, Validators.required],
          icon: [spec.icon],
          displayOrder: [spec.displayOrder]
        }));
      });

      this.productImages.clear();
      product.productImages.forEach(img => {
        this.productImages.push(this.fb.group({
          imageUrl: [img.imageUrl],
          displayOrder: [img.displayOrder]
        }));
      });
    });
  }

  addSpecification(): void {
    this.productSpecifications.push(this.fb.group({
      nameAr: ['', Validators.required],
      nameEn: ['', Validators.required],
      valueAr: ['', Validators.required],
      valueEn: ['', Validators.required],
      icon: ['fas fa-leaf'],
      displayOrder: [this.productSpecifications.length]
    }));
  }

  removeSpecification(index: number): void {
    this.productSpecifications.removeAt(index);
  }

  removeAdditionalImage(index: number): void {
    this.productImages.removeAt(index);
  }

  onFileSelected(event: any, main: boolean = true): void {
    const file = event.target.files[0];
    if (file) {
      this.isUploading = true;
      this.productService.uploadImage(file).subscribe({
        next: (response) => {
          if (main) {
            this.imageUrl = response.url;
            this.productForm.patchValue({ imageUrl: response.url });
          } else {
            this.productImages.push(this.fb.group({
              imageUrl: [response.url],
              displayOrder: [this.productImages.length]
            }));
          }
          this.isUploading = false;
        },
        error: () => {
          this.errorMessage = 'Image upload failed';
          this.isUploading = false;
        }
      });
    }
  }

  onSubmit(): void {
    if (this.productForm.invalid) {
      // Mark all as touched to show errors
      this.productForm.markAllAsTouched();
      this.productSpecifications.controls.forEach(control => {
        (control as FormGroup).markAllAsTouched();
      });

      // Select tab with errors if needed
      const hasArError = this.productForm.get('nameAr')?.invalid ||
        this.productSpecifications.controls.some(c => c.get('nameAr')?.invalid || c.get('valueAr')?.invalid);

      if (hasArError) {
        this.activeTab = 'ar';
      } else {
        this.activeTab = 'en';
      }
      return;
    }

    this.isSubmitting = true;
    const productData = this.productForm.value;

    if (this.isEditMode && this.productId) {
      this.productService.update(this.productId, productData).subscribe({
        next: () => this.router.navigate(['/admin/products']),
        error: (err) => {
          this.errorMessage = err.error?.message || 'Update failed';
          this.isSubmitting = false;
        }
      });
    } else {
      this.productService.create(productData).subscribe({
        next: () => this.router.navigate(['/admin/products']),
        error: (err) => {
          this.errorMessage = err.error?.message || 'Creation failed';
          this.isSubmitting = false;
        }
      });
    }
  }
}

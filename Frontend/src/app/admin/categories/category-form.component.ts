import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CategoryService } from '../../services/category.service';
import { ProductService } from '../../core/services/product.service';
import { Category, CategoryType } from '../../models';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-admin-category-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule, TranslateModule],
  template: `
    <div class="admin-container">
      <header class="admin-header">
        <div class="header-text">
          <h1>{{ isEditMode ? ('ADMIN.EDIT_CATEGORY' | translate) : ('ADMIN.ADD_NEW_CATEGORY_TITLE' | translate) }}</h1>
          <p>{{ isEditMode ? ('ADMIN.UPDATE_CATEGORY_DETAILS' | translate) : ('ADMIN.CREATE_NEW_CATEGORY_DESC' | translate) }}</p>
        </div>
        <button class="btn btn-outline" routerLink="/admin/categories">{{ 'ADMIN.CANCEL' | translate }}</button>
      </header>

      <div class="card glass animate-slide-up">
        <form [formGroup]="categoryForm" (ngSubmit)="onSubmit()" class="category-form">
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
                  <img src="assets/images/flags/sa.png" alt="AR" class="tab-flag" onerror="this.style.display='none'">
                  <span>المحتوى العربي</span>
                </button>
                <button 
                  type="button" 
                  class="tab-btn" 
                  [class.active]="activeTab === 'en'" 
                  (click)="activeTab = 'en'"
                >
                  <img src="assets/images/flags/us.png" alt="EN" class="tab-flag" onerror="this.style.display='none'">
                  <span>المحتوى الإنجليزي</span>
                </button>
              </div>

              <!-- Arabic Content -->
              <div class="tab-content" *ngIf="activeTab === 'ar'" animate="fade-in">
                <div class="form-group">
                  <label>اسم الفئة</label>
                  <input type="text" formControlName="nameAr" placeholder="ادخل اسم الفئه او التصنيف" dir="rtl">
                  <div class="error" *ngIf="categoryForm.get('nameAr')?.touched && categoryForm.get('nameAr')?.invalid">
                    {{ 'ADMIN.NAME_REQUIRED' | translate }}
                  </div>
                </div>

                <div class="form-group">
                  <label>وصف الفئة</label>
                  <textarea formControlName="descriptionAr" rows="3" placeholder="ادخل وصف الفئه او التصنيف" dir="rtl"></textarea>
                </div>
              </div>

              <!-- English Content -->
              <div class="tab-content" *ngIf="activeTab === 'en'" animate="fade-in">
                <div class="form-group">
                  <label>اسم الفئة</label>
                  <input type="text" formControlName="nameEn" placeholder="ادخل اسم الفئه او التصنيف" dir="ltr">
                  <div class="error" *ngIf="categoryForm.get('nameEn')?.touched && categoryForm.get('nameEn')?.invalid">
                    {{ 'ADMIN.NAME_REQUIRED' | translate }}
                  </div>
                </div>

                <div class="form-group">
                  <label>وصف الفئة</label>
                  <textarea formControlName="descriptionEn" rows="3" [placeholder]="'ADMIN.ENTER_CATEGORY_DESC_EN' | translate" dir="ltr"></textarea>
                </div>
              </div>

              <div class="form-group">
                <label>نوع الفئة</label>
                <select formControlName="type" (change)="onTypeChange()">
                  <option [ngValue]="CategoryType.Product">{{ 'ADMIN.TYPE_PRODUCT' | translate }}</option>
                  <option [ngValue]="CategoryType.Article">{{ 'ADMIN.TYPE_ARTICLE' | translate }}</option>
                </select>
              </div>

              <div class="form-group">
                <label>القسم الرئيسي</label>
                <select formControlName="parentCategoryId">
                  <option [ngValue]="null">{{ 'ADMIN.NONE_MAIN_CATEGORY' | translate }}</option>
                  <option *ngFor="let cat of filteredParentCategories" [ngValue]="cat.id">
                    {{ translate.currentLang === 'ar' ? cat.nameAr : cat.nameEn }}
                  </option>
                </select>
                <p class="hint">{{ 'ADMIN.PARENT_CATEGORY_HINT' | translate }}</p>
              </div>
            </div>

            <div class="form-sidebar">
              <div class="form-group">
                <label>صورة الفئة</label>
                <div class="image-upload-box" (click)="fileInput.click()">
                  <img *ngIf="imageUrl" [src]="imageUrl" class="preview-img">
                  <div *ngIf="!imageUrl" class="upload-placeholder">
                    <span class="icon">📸</span>
                    <p>اضغط لتحميل</p>
                  </div>
                  <input #fileInput type="file" (change)="onFileSelected($event)" hidden accept="image/*">
                </div>
                <div class="upload-progress" *ngIf="isUploading">
                  <div class="progress-bar" [style.width.%]="100"></div>
                  <span>{{ 'ADMIN.UPLOADING' | translate }}</span>
                </div>
              </div>

              <div class="form-group">
                <label>ترتيب العرض</label>
                <input type="number" formControlName="displayOrder">
              </div>

              <div class="form-group checkbox-group">
                <label class="checkbox-label">
                  <input type="checkbox" formControlName="isActive">
                  نشط
                </label>
              </div>

              <button type="submit" class="btn btn-primary btn-block" [disabled]="categoryForm.invalid || isUploading || isSubmitting">
                {{ isEditMode ? ('ADMIN.UPDATE_CATEGORY' | translate) : ('ADMIN.CREATE_CATEGORY' | translate) }}
              </button>
              <div class="error-message" *ngIf="errorMessage">{{ errorMessage }}</div>
            </div>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .admin-container { padding: 20px; max-width: 1000px; margin: 0 auto; }
    .admin-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 30px;
      h1 { margin: 0; font-size: 2rem; }
      p { color: var(--text-light); margin: 5px 0 0; }
    }
    .category-form { padding: 20px; }
    .form-grid {
      display: grid;
      grid-template-columns: 1.5fr 1fr;
      gap: 40px;
    }
    .form-group {
      margin-bottom: 25px;
      label { display: block; margin-bottom: 8px; font-weight: 700; color: var(--primary-dark); }
      input[type="text"], input[type="number"], select, textarea {
        width: 100%;
        padding: 12px;
        border: 1px solid #e2e8f0;
        border-radius: 10px;
        background: #f8fafc;
        &:focus { outline: none; border-color: var(--primary-color); background: white; }
      }
      .hint { font-size: 0.85rem; color: var(--text-light); margin-top: 5px; }
    }
    .image-upload-box {
      border: 2px dashed #e2e8f0;
      border-radius: 15px;
      height: 200px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      overflow: hidden;
      transition: var(--transition);
      &:hover { border-color: var(--primary-color); background: rgba(46, 125, 50, 0.05); }
      .preview-img { width: 100%; height: 100%; object-fit: cover; }
      .upload-placeholder { text-align: center; color: var(--text-light); .icon { font-size: 2rem; } }
    }
    .upload-progress {
      margin-top: 10px;
      .progress-bar { height: 4px; background: var(--primary-color); border-radius: 2px; transition: width 0.3s; }
      span { font-size: 0.8rem; color: var(--text-light); }
    }
    .checkbox-group {
      .checkbox-label {
        display: flex;
        align-items: center;
        gap: 10px;
        font-weight: 600;
        cursor: pointer;
      }
    }
    .form-tabs {
      display: flex;
      gap: 10px;
      margin-bottom: 30px;
      padding-bottom: 15px;
      border-bottom: 1px solid #e2e8f0;

      .tab-btn {
        display: flex;
        align-items: center;
        gap: 8px;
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
          color: var(--primary-color);
        }

        &.active {
          background: var(--primary-color);
          color: white;
          box-shadow: 0 4px 12px rgba(132, 204, 22, 0.2);
        }

        .tab-flag {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          object-fit: cover;
        }
      }
    }
    .btn-block { width: 100%; padding: 15px; margin-top: 20px; }
    .error { color: #ef4444; font-size: 0.85rem; margin-top: 5px; }
    .error-message { color: #ef4444; margin-top: 15px; font-weight: 600; text-align: center; }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    [animate="fade-in"] {
      animation: fadeIn 0.4s ease-out forwards;
    }
  `]
})
export class AdminCategoryFormComponent implements OnInit {
  categoryForm: FormGroup;
  isEditMode = false;
  categoryId: number | null = null;
  parentCategories: Category[] = [];
  imageUrl: string = '';
  isUploading = false;
  isSubmitting = false;
  errorMessage = '';
  CategoryType = CategoryType;
  filteredParentCategories: Category[] = [];
  activeTab: 'ar' | 'en' = 'ar';

  constructor(
    private fb: FormBuilder,
    private categoryService: CategoryService,
    private productService: ProductService,
    private route: ActivatedRoute,
    private router: Router,
    public translate: TranslateService
  ) {
    this.categoryForm = this.fb.group({
      nameAr: ['', Validators.required],
      nameEn: ['', Validators.required],
      type: [CategoryType.Product, Validators.required],
      descriptionAr: [''],
      descriptionEn: [''],
      parentCategoryId: [null],
      displayOrder: [0],
      isActive: [true]
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.categoryId = +id;
      this.categoryService.getById(this.categoryId).subscribe(category => {
        this.categoryForm.patchValue(category);
        this.imageUrl = category.imageUrl;
        this.loadParentCategories(); // Load parents after patching type
      });
    } else {
      this.loadParentCategories();
    }
  }

  onTypeChange() {
    this.categoryForm.patchValue({ parentCategoryId: null });
    this.loadParentCategories();
  }

  loadParentCategories() {
    const selectedType = this.categoryForm.get('type')?.value;
    this.categoryService.getAll(selectedType).subscribe({
      next: (cats) => {
        this.filteredParentCategories = this.isEditMode && this.categoryId
          ? cats.filter(c => c.id !== this.categoryId)
          : cats;
      },
      error: (err) => console.error('Failed to load categories', err)
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.isUploading = true;
      this.productService.uploadImage(file).subscribe({
        next: (res) => {
          this.imageUrl = res.url;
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
    if (this.categoryForm.invalid) return;

    this.isSubmitting = true;
    this.errorMessage = '';
    const formValue = this.categoryForm.value;
    const categoryData = {
      ...formValue,
      imageUrl: this.imageUrl
    };

    const request = this.isEditMode && this.categoryId
      ? this.categoryService.update(this.categoryId, categoryData)
      : this.categoryService.create(categoryData);

    request.subscribe({
      next: () => {
        this.router.navigate(['/admin/categories']);
      },
      error: (err) => {
        console.error('Error saving category:', err);
        this.errorMessage = err.error?.message || err.message || this.translate.instant('ADMIN.SAVE_CATEGORY_FAILED');
        this.isSubmitting = false;
      }
    });
  }
}

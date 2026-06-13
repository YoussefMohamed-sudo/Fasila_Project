import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { FaqService, FAQ, CreateFAQDto } from '../../services/faq.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-admin-faq-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, TranslateModule],
  template: `
    <div class="admin-container">
      <header class="admin-header">
        <div class="header-text">
          <h1>{{ isEditMode ? ('ADMIN.EDIT_FAQ' | translate) : ('ADMIN.ADD_NEW_FAQ' | translate) }}</h1>
          <p>{{ isEditMode ? ('ADMIN.UPDATE_FAQ_INFO' | translate) : ('ADMIN.FILL_FAQ_DETAILS' | translate) }}</p>
        </div>
        <button class="btn btn-outline" routerLink="/admin/faqs">{{ 'ADMIN.CANCEL' | translate }}</button>
      </header>

      <div class="card glass animate-slide-up">
        <form [formGroup]="faqForm" (ngSubmit)="onSubmit()" class="faq-form">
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
                  <span>{{ 'Arabic Content' }}</span>
                </button>
                <button 
                  type="button" 
                  class="tab-btn" 
                  [class.active]="activeTab === 'en'" 
                  (click)="activeTab = 'en'"
                >
                  <img src="assets/images/flags/us.png" alt="EN" class="tab-flag" onerror="this.style.display='none'">
                  <span>{{ 'English Content' }}</span>
                </button>
              </div>

              <!-- Arabic Content -->
              <div class="tab-content" *ngIf="activeTab === 'ar'" animate="fade-in">
                <div class="form-group">
                  <label>{{ 'ADMIN.QUESTION_AR' | translate }} <span class="required">*</span></label>
                  <textarea 
                    formControlName="questionAr" 
                    rows="3" 
                    [placeholder]="'ADMIN.ENTER_FAQ_QUESTION_AR' | translate"
                    [class.error]="faqForm.get('questionAr')?.touched && faqForm.get('questionAr')?.invalid"
                    dir="rtl"
                  ></textarea>
                  <div class="error" *ngIf="faqForm.get('questionAr')?.touched && faqForm.get('questionAr')?.invalid">
                    {{ 'ADMIN.QUESTION_REQUIRED' | translate }}
                  </div>
                </div>

                <div class="form-group">
                  <label>{{ 'ADMIN.ANSWER_AR' | translate }} <span class="required">*</span></label>
                  <textarea 
                    formControlName="answerAr" 
                    rows="8" 
                    [placeholder]="'ADMIN.ENTER_FAQ_ANSWER_AR' | translate"
                    [class.error]="faqForm.get('answerAr')?.touched && faqForm.get('answerAr')?.invalid"
                    dir="rtl"
                  ></textarea>
                  <div class="error" *ngIf="faqForm.get('answerAr')?.touched && faqForm.get('answerAr')?.invalid">
                    {{ 'ADMIN.ANSWER_REQUIRED' | translate }}
                  </div>
                </div>
              </div>

              <!-- English Content -->
              <div class="tab-content" *ngIf="activeTab === 'en'" animate="fade-in">
                <div class="form-group">
                  <label>{{ 'ADMIN.QUESTION_EN' | translate }} <span class="required">*</span></label>
                  <textarea 
                    formControlName="questionEn" 
                    rows="3" 
                    [placeholder]="'ADMIN.ENTER_FAQ_QUESTION_EN' | translate"
                    [class.error]="faqForm.get('questionEn')?.touched && faqForm.get('questionEn')?.invalid"
                    dir="ltr"
                  ></textarea>
                  <div class="error" *ngIf="faqForm.get('questionEn')?.touched && faqForm.get('questionEn')?.invalid">
                    {{ 'ADMIN.QUESTION_REQUIRED' | translate }}
                  </div>
                </div>

                <div class="form-group">
                  <label>{{ 'ADMIN.ANSWER_EN' | translate }} <span class="required">*</span></label>
                  <textarea 
                    formControlName="answerEn" 
                    rows="8" 
                    [placeholder]="'ADMIN.ENTER_FAQ_ANSWER_EN' | translate"
                    [class.error]="faqForm.get('answerEn')?.touched && faqForm.get('answerEn')?.invalid"
                    dir="ltr"
                  ></textarea>
                  <div class="error" *ngIf="faqForm.get('answerEn')?.touched && faqForm.get('answerEn')?.invalid">
                    {{ 'ADMIN.ANSWER_REQUIRED' | translate }}
                  </div>
                </div>
              </div>
            </div>

            <div class="form-sidebar">
              <div class="form-group">
                <label>{{ 'ADMIN.DISPLAY_ORDER' | translate }}</label>
                <input 
                  type="number" 
                  formControlName="displayOrder" 
                  [placeholder]="'0'"
                  min="0"
                />
                <small class="help-text">{{ 'ADMIN.DISPLAY_ORDER_HINT' | translate }}</small>
              </div>

              <div class="form-group checkbox-group">
                <label class="checkbox-label">
                  <input type="checkbox" formControlName="isActive">
                  {{ 'ADMIN.IS_ACTIVE' | translate }}
                </label>
              </div>

              <button type="submit" class="btn btn-primary btn-block" [disabled]="faqForm.invalid || isSubmitting">
                <i class="fas fa-spinner fa-spin" *ngIf="isSubmitting"></i>
                {{ isEditMode ? ('ADMIN.UPDATE_FAQ' | translate) : ('ADMIN.CREATE_FAQ' | translate) }}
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
      
      .header-text {
        h1 { margin: 0; font-size: 2rem; color: var(--primary-dark); }
        p { color: var(--text-light); margin: 5px 0 0; }
      }
    }

    .faq-form { padding: 20px; }
    
    .form-grid { 
      display: grid; 
      grid-template-columns: 2fr 1fr; 
      gap: 40px; 
      
      @media (max-width: 992px) { 
        grid-template-columns: 1fr; 
      }
    }

    .form-tabs {
      display: flex;
      gap: 10px;
      margin-bottom: 30px;
      padding-bottom: 10px;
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

    .form-group {
      margin-bottom: 25px;
      
      label { 
        display: block; 
        margin-bottom: 8px; 
        font-weight: 700; 
        color: var(--primary-dark); 
        
        .required { color: #ef4444; }
      }
      
      input, textarea {
        width: 100%;
        padding: 12px;
        border: 1px solid #e2e8f0;
        border-radius: 10px;
        background: #f8fafc;
        font-family: inherit;
        font-size: 1rem;
        transition: all 0.3s ease;
        
        &:focus { 
          outline: none; 
          border-color: var(--primary-color); 
          background: white; 
          box-shadow: 0 0 0 3px rgba(132, 204, 22, 0.1);
        }
        
        &.error { border-color: #ef4444; background: #fff5f5; }
      }

      .help-text {
        display: block;
        margin-top: 5px;
        color: var(--text-light);
        font-size: 0.85rem;
      }
    }

    .checkbox-group {
      .checkbox-label {
        display: flex;
        align-items: center;
        gap: 10px;
        font-weight: 600;
        cursor: pointer;
        color: var(--primary-dark);
      }
    }

    .btn-block { width: 100%; padding: 15px; margin-top: 20px; }
    
    .error { color: #ef4444; font-size: 0.85rem; margin-top: 5px; }
    .error-message { color: #ef4444; margin-top: 15px; font-weight: 600; text-align: center; }

    .glass {
      background: rgba(255, 255, 255, 0.7);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border: 1px solid rgba(255, 255, 255, 0.3);
    }

    @keyframes slideUp {
      from { opacity: 0; transform: translateY(30px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    .animate-slide-up {
      animation: slideUp 0.8s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    [animate="fade-in"] {
      animation: fadeIn 0.4s ease-out forwards;
    }
  `]
})
export class AdminFaqFormComponent implements OnInit {
  faqForm: FormGroup;
  isEditMode = false;
  isSubmitting = false;
  faqId?: number;
  errorMessage = '';
  activeTab: 'ar' | 'en' = 'ar';

  constructor(
    private fb: FormBuilder,
    private faqService: FaqService,
    private router: Router,
    private route: ActivatedRoute,
    private translate: TranslateService
  ) {
    this.faqForm = this.fb.group({
      questionAr: ['', Validators.required],
      questionEn: ['', Validators.required],
      answerAr: ['', Validators.required],
      answerEn: ['', Validators.required],
      displayOrder: [0],
      isActive: [true]
    });
  }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.isEditMode = true;
        this.faqId = +params['id'];
        this.loadFaq(this.faqId);
      }
    });
  }

  loadFaq(id: number) {
    this.faqService.getById(id).subscribe({
      next: (faq) => {
        this.faqForm.patchValue({
          questionAr: faq.questionAr,
          questionEn: faq.questionEn,
          answerAr: faq.answerAr,
          answerEn: faq.answerEn,
          displayOrder: faq.displayOrder || 0,
          isActive: faq.isActive !== false
        });
      },
      error: (error) => {
        console.error('Error loading FAQ:', error);
        this.errorMessage = this.translate.instant('ADMIN.LOAD_FAQ_ERROR');
        this.router.navigate(['/admin/faqs']);
      }
    });
  }

  onSubmit() {
    if (this.faqForm.invalid) {
      Object.keys(this.faqForm.controls).forEach(key => {
        this.faqForm.get(key)?.markAsTouched();
      });
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';

    const faqData: CreateFAQDto = {
      questionAr: this.faqForm.value.questionAr,
      questionEn: this.faqForm.value.questionEn,
      answerAr: this.faqForm.value.answerAr,
      answerEn: this.faqForm.value.answerEn,
      displayOrder: this.faqForm.value.displayOrder,
      isActive: this.faqForm.value.isActive
    };

    const observable = this.isEditMode && this.faqId
      ? this.faqService.update(this.faqId, faqData)
      : this.faqService.create(faqData);

    observable.subscribe({
      next: () => {
        this.router.navigate(['/admin/faqs']);
      },
      error: (error) => {
        console.error('Error saving FAQ:', error);
        this.errorMessage = this.translate.instant('ADMIN.SAVE_FAQ_FAILED');
        this.isSubmitting = false;
      }
    });
  }
}

import { Component, OnInit, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ArticleService } from '../../services/article.service';
import { ProductService } from '../../core/services/product.service';
import { CategoryService } from '../../services/category.service';
import { Category, CategoryType } from '../../models';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-admin-article-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule, TranslateModule],
  template: `
    <div class="admin-container">
      <header class="admin-header">
        <div class="header-text">
          <h1>{{ isEditMode ? ('ADMIN.EDIT_ARTICLE' | translate) : ('ADMIN.ADD_NEW_ARTICLE' | translate) }}</h1>
          <p>{{ isEditMode ? ('ADMIN.UPDATE_ARTICLE_INFO' | translate) : ('ADMIN.CREATE_NEW_ARTICLE_DESC' | translate) }}</p>
        </div>
        <button class="btn btn-outline" routerLink="/admin/articles">{{ 'ADMIN.CANCEL' | translate }}</button>
      </header>

      <div class="card glass animate-slide-up">
        <form [formGroup]="articleForm" (ngSubmit)="onSubmit()" class="article-form">
          <div class="form-grid">
            <div class="form-main">
              <!-- Language Tabs -->
              <div class="language-tabs">
                <button type="button" class="tab-btn" [class.active]="activeTab === 'ar'" (click)="setTab('ar')">
                  <span class="flag">🇪🇬</span> العربية
                </button>
                <button type="button" class="tab-btn" [class.active]="activeTab === 'en'" (click)="setTab('en')">
                  <span class="flag">🇺🇸</span> English
                </button>
              </div>

              <!-- Arabic Section -->
              <div class="tab-content" [class.active]="activeTab === 'ar'">
                <div class="form-group">
                  <label>{{ 'ADMIN.TITLE' | translate }} ({{ 'ADMIN.AR' | translate }})</label>
                  <input type="text" formControlName="titleAr" [placeholder]="'ADMIN.ENTER_ARTICLE_TITLE' | translate" dir="rtl">
                  <div class="error" *ngIf="articleForm.get('titleAr')?.touched && articleForm.get('titleAr')?.invalid">
                    {{ 'ADMIN.TITLE_REQUIRED' | translate }}
                  </div>
                </div>

                <div class="form-group">
                  <label>{{ 'ADMIN.SUMMARY' | translate }} ({{ 'ADMIN.AR' | translate }})</label>
                  <textarea formControlName="summaryAr" rows="3" [placeholder]="'ADMIN.ENTER_ARTICLE_SUMMARY' | translate" dir="rtl"></textarea>
                </div>
              </div>

              <!-- English Section -->
              <div class="tab-content" [class.active]="activeTab === 'en'">
                <div class="form-group">
                  <label>{{ 'ADMIN.TITLE' | translate }} ({{ 'ADMIN.EN' | translate }})</label>
                  <input type="text" formControlName="titleEn" [placeholder]="'ADMIN.ENTER_ARTICLE_TITLE' | translate">
                  <div class="error" *ngIf="articleForm.get('titleEn')?.touched && articleForm.get('titleEn')?.invalid">
                    {{ 'ADMIN.TITLE_REQUIRED' | translate }}
                  </div>
                </div>

                <div class="form-group">
                  <label>{{ 'ADMIN.SUMMARY' | translate }} ({{ 'ADMIN.EN' | translate }})</label>
                  <textarea formControlName="summaryEn" rows="3" [placeholder]="'ADMIN.ENTER_ARTICLE_SUMMARY' | translate"></textarea>
                </div>
              </div>

              <div class="form-group">
                <label>{{ 'ADMIN.CONTENT' | translate }} ({{ activeTab === 'ar' ? ('ADMIN.AR' | translate) : ('ADMIN.EN' | translate) }})</label>
                
                <div class="editor-container">
                  <div class="toolbar">
                    <button type="button" (click)="formatText('bold')" title="Bold"><b>B</b></button>
                    <button type="button" (click)="formatText('italic')" title="Italic"><i>I</i></button>
                    <button type="button" (click)="formatText('underline')" title="Underline"><u>U</u></button>
                    <div class="separator"></div>
                    
                    <select (change)="changeFontSize($event)" class="toolbar-select" title="Font Size">
                      <option value="">Size</option>
                      <option value="1">Small</option>
                      <option value="3">Normal</option>
                      <option value="5">Large</option>
                      <option value="7">Huge</option>
                    </select>
                    
                    <input type="color" (change)="changeTextColor($event)" class="color-picker" title="Text Color">
                    
                    <div class="separator"></div>
                    
                    <button type="button" (click)="formatText('justifyLeft')" title="Align Left">⬅</button>
                    <button type="button" (click)="formatText('justifyCenter')" title="Align Center">⬌</button>
                    <button type="button" (click)="formatText('justifyRight')" title="Align Right">➡</button>
                    
                    <div class="separator"></div>
                    
                    <button type="button" (click)="formatText('formatBlock', 'h2')" title="Heading 2">H2</button>
                    <button type="button" (click)="formatText('formatBlock', 'h3')" title="Heading 3">H3</button>
                    <button type="button" (click)="formatText('formatBlock', 'p')" title="Paragraph">P</button>
                    
                    <div class="separator"></div>
                    
                    <button type="button" (click)="formatText('insertUnorderedList')" title="Bullet List">• List</button>
                    <button type="button" (click)="formatText('insertOrderedList')" title="Numbered List">1. List</button>
                    
                    <div class="separator"></div>
                    
                    <button type="button" (click)="insertLink()" title="Insert Link">🔗 Link</button>
                    <button type="button" (click)="insertImageFromUrl()" title="Insert Image">🖼️ Image</button>
                    <button type="button" (click)="formatText('insertHorizontalRule')" title="Horizontal Line">—</button>
                    
                    <div class="separator"></div>
                    
                    <button type="button" (click)="formatText('removeFormat')" title="Clear Formatting" class="btn-danger">✕ Clear</button>
                  </div>
                  <div #contentEditor 
                       class="visual-editor" 
                       contenteditable="true"
                       (input)="onContentChange()"
                       [attr.dir]="activeTab === 'ar' ? 'rtl' : 'ltr'"
                       [attr.placeholder]="'ADMIN.START_WRITING' | translate">
                  </div>
                </div>
                
                <div class="error" *ngIf="(activeTab === 'ar' ? articleForm.get('contentAr') : articleForm.get('contentEn'))?.touched && (activeTab === 'ar' ? articleForm.get('contentAr') : articleForm.get('contentEn'))?.invalid">
                  {{ 'ADMIN.CONTENT_REQUIRED' | translate }}
                </div>
              </div>
            </div>

            <div class="form-sidebar">
              <div class="form-group">
                <label>{{ 'ADMIN.FEATURED_IMAGE' | translate }}</label>
                <div class="image-upload-box" (click)="fileInput.click()">
                  <img *ngIf="imageUrl" [src]="imageUrl" class="preview-img img-cover">
                  <div *ngIf="!imageUrl" class="upload-placeholder">
                    <span class="icon">🖼️</span>
                    <p>{{ 'ADMIN.CLICK_TO_UPLOAD' | translate }}</p>
                  </div>
                  <input #fileInput type="file" (change)="onFileSelected($event)" hidden accept="image/*">
                </div>
              </div>

              <div class="form-group">
                <label>{{ 'ADMIN.AUTHOR_NAME' | translate }}</label>
                <input type="text" formControlName="author" [placeholder]="'ADMIN.ENTER_AUTHOR_NAME' | translate">
              </div>

              <div class="form-group">
                <label>{{ 'ADMIN.CATEGORY' | translate }}</label>
                <select formControlName="categoryId">
                  <option [ngValue]="null">{{ 'ADMIN.SELECT_CATEGORY' | translate }}</option>
                  <option *ngFor="let cat of categories" [ngValue]="cat.id">
                    {{ translate.currentLang === 'ar' ? cat.nameAr : cat.nameEn }}
                  </option>
                </select>
              </div>

                <div class="form-group checkbox-group">
                  <label class="checkbox-label">
                    <input type="checkbox" formControlName="isActive">
                    {{ 'ADMIN.PUBLISHED_STATUS' | translate }}
                  </label>
                </div>
                
                <div class="form-group checkbox-group">
                  <label class="checkbox-label">
                    <input type="checkbox" formControlName="isFeatured">
                    {{ 'ADMIN.FEATURED_ON_HOME' | translate }}
                  </label>
                </div>

              <button type="submit" class="btn btn-primary btn-block" [disabled]="articleForm.invalid || isUploading || isSubmitting">
                {{ isEditMode ? ('ADMIN.UPDATE_ARTICLE' | translate) : ('ADMIN.PUBLISH_ARTICLE' | translate) }}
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
    .article-form { padding: 20px; }
    .language-tabs {
      display: flex;
      gap: 10px;
      margin-bottom: 25px;
      padding: 5px;
      background: #f1f5f9;
      border-radius: 12px;
      width: fit-content;

      .tab-btn {
        padding: 8px 20px;
        border: none;
        background: transparent;
        color: #64748b;
        font-weight: 700;
        cursor: pointer;
        border-radius: 8px;
        transition: all 0.3s;
        display: flex;
        align-items: center;
        gap: 8px;

        .flag { font-size: 1.2rem; }

        &.active {
          background: white;
          color: var(--primary-color);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
        }

        &:hover:not(.active) {
          background: rgba(255, 255, 255, 0.5);
        }
      }
    }
    .tab-content {
      display: none;
      &.active { display: block; }
    }
    .form-grid { display: grid; grid-template-columns: 2fr 1fr; gap: 40px; }
    .form-group {
      margin-bottom: 25px;
      label { display: block; margin-bottom: 8px; font-weight: 700; color: var(--primary-dark); }
      input, textarea {
        width: 100%;
        padding: 12px;
        border: 1px solid #e2e8f0;
        border-radius: 10px;
        background: #f8fafc;
        &:focus { outline: none; border-color: var(--primary-color); background: white; }
      }
    }
    .editor-container {
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      overflow: hidden;
      background: white;
      .toolbar {
        background: #f8fafc;
        padding: 10px;
        border-bottom: 1px solid #e2e8f0;
        display: flex;
        align-items: center;
        gap: 5px;
        flex-wrap: wrap;
        button {
          padding: 6px 12px;
          border: 1px solid #e2e8f0;
          background: white;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 600;
          transition: var(--transition);
          &:hover { background: #f1f5f9; border-color: var(--primary-color); }
          &:active { transform: scale(0.95); }
          &.btn-danger { 
            background: #fee2e2; 
            color: #991b1b; 
            border-color: #fca5a5;
            &:hover { background: #fecaca; }
          }
        }
        .toolbar-select {
          padding: 6px 10px;
          border: 1px solid #e2e8f0;
          background: white;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 600;
          font-size: 0.85rem;
          &:hover { border-color: var(--primary-color); }
        }
        .color-picker {
          width: 40px;
          height: 32px;
          border: 1px solid #e2e8f0;
          border-radius: 6px;
          cursor: pointer;
          &:hover { border-color: var(--primary-color); }
        }
        .separator {
          width: 1px;
          height: 20px;
          background: #e2e8f0;
          margin: 0 5px;
        }
      }
      .visual-editor {
        min-height: 400px;
        padding: 20px;
        font-size: 1.1rem;
        line-height: 1.8;
        color: #1e293b;
        outline: none;
        &:empty:before {
          content: attr(placeholder);
          color: #94a3b8;
        }
        h2 { font-size: 2rem; margin: 30px 0 15px; font-weight: 800; color: var(--primary-dark); }
        h3 { font-size: 1.5rem; margin: 25px 0 12px; font-weight: 700; color: var(--primary-dark); }
        p { margin-bottom: 15px; }
        ul, ol { margin: 15px 0; padding-left: 30px; }
        :host-context(.rtl) .visual-editor {
          ul, ol { padding-left: 0; padding-right: 30px; }
        }
        li { margin-bottom: 8px; }
        img { 
          max-width: 100%; 
          height: auto; 
          border-radius: 12px; 
          margin: 20px 0; 
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }
      }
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
    .checkbox-group {
      .checkbox-label {
        display: flex;
        align-items: center;
        gap: 10px;
        font-weight: 600;
        cursor: pointer;
      }
    }
    .btn-block { width: 100%; padding: 15px; margin-top: 20px; }
    .error { color: #ef4444; font-size: 0.85rem; margin-top: 5px; }
    .error-message { color: #ef4444; margin-top: 15px; font-weight: 600; text-align: center; }
    @media (max-width: 992px) { .form-grid { grid-template-columns: 1fr; } }
  `]
})
export class AdminArticleFormComponent implements OnInit, AfterViewInit {
  @ViewChild('contentEditor') contentEditor!: ElementRef<HTMLDivElement>;

  articleForm: FormGroup;
  isEditMode = false;
  articleId: number | null = null;
  imageUrl: string = '';
  isUploading = false;
  isSubmitting = false;
  errorMessage = '';
  categories: Category[] = [];
  activeTab: 'ar' | 'en' = 'ar';

  constructor(
    private fb: FormBuilder,
    private articleService: ArticleService,
    private productService: ProductService,
    private categoryService: CategoryService,
    private route: ActivatedRoute,
    private router: Router,
    public translate: TranslateService
  ) {
    this.articleForm = this.fb.group({
      titleAr: ['', Validators.required],
      titleEn: ['', Validators.required],
      contentAr: ['', Validators.required],
      contentEn: ['', Validators.required],
      summaryAr: [''],
      summaryEn: [''],
      author: ['', Validators.required],
      categoryId: [null],
      isActive: [true],
      isFeatured: [false]
    });
  }

  ngOnInit(): void {
    this.loadCategories();
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.articleId = +id;
      this.articleService.getById(this.articleId).subscribe(article => {
        this.articleForm.patchValue(article);
        this.imageUrl = article.imageUrl || '';
        // Set content to editor after view init
        setTimeout(() => {
          this.updateEditorContent();
        }, 100);
      });
    }
  }

  setTab(tab: 'ar' | 'en') {
    // Save current editor content to the form before switching
    this.onContentChange();
    this.activeTab = tab;
    // Load new language content into editor
    this.updateEditorContent();
  }

  updateEditorContent() {
    if (this.contentEditor) {
      const content = this.activeTab === 'ar'
        ? this.articleForm.get('contentAr')?.value
        : this.articleForm.get('contentEn')?.value;
      this.contentEditor.nativeElement.innerHTML = content || '';
    }
  }

  ngAfterViewInit(): void {
    // Focus on editor when ready
    if (this.contentEditor && !this.isEditMode) {
      this.contentEditor.nativeElement.focus();
    }
  }

  formatText(command: string, value?: string) {
    document.execCommand(command, false, value);
    this.contentEditor.nativeElement.focus();
  }

  changeFontSize(event: any) {
    const size = event.target.value;
    if (size) {
      document.execCommand('fontSize', false, size);
      this.contentEditor.nativeElement.focus();
    }
    event.target.value = ''; // Reset select
  }

  changeTextColor(event: any) {
    const color = event.target.value;
    document.execCommand('foreColor', false, color);
    this.contentEditor.nativeElement.focus();
  }

  insertLink() {
    const url = prompt(this.translate.instant('ADMIN.PROMPT_URL'));
    if (!url) return;

    const selection = window.getSelection();
    if (selection && selection.toString()) {
      document.execCommand('createLink', false, url);
    } else {
      const linkText = prompt(this.translate.instant('ADMIN.PROMPT_LINK_TEXT')) || url;
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.textContent = linkText;
      anchor.target = '_blank';
      anchor.style.color = 'var(--primary-color)';
      anchor.style.textDecoration = 'underline';

      const range = selection?.getRangeAt(0);
      if (range) {
        range.deleteContents();
        range.insertNode(anchor);
        range.collapse(false);
      }
    }
    this.contentEditor.nativeElement.focus();
    this.onContentChange();
  }

  insertImageFromUrl() {
    const url = prompt(this.translate.instant('ADMIN.PROMPT_IMAGE_URL'));
    if (!url) return;

    const img = document.createElement('img');
    img.src = url;
    img.alt = 'Article Image';
    img.style.maxWidth = '100%';
    img.style.height = 'auto';
    img.style.borderRadius = '12px';
    img.style.margin = '20px 0';
    img.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';

    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      range.deleteContents();
      range.insertNode(img);
      range.collapse(false);
    }

    this.contentEditor.nativeElement.focus();
    this.onContentChange();
  }

  onContentChange() {
    const html = this.contentEditor.nativeElement.innerHTML;
    if (this.activeTab === 'ar') {
      this.articleForm.get('contentAr')?.setValue(html);
    } else {
      this.articleForm.get('contentEn')?.setValue(html);
    }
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
          this.errorMessage = 'Image upload failed';
        }
      });
    }
  }

  onSubmit() {
    if (this.articleForm.invalid) return;

    this.isSubmitting = true;
    this.errorMessage = '';

    const articleData = {
      ...this.articleForm.value,
      imageUrl: this.imageUrl
    };

    const request = this.isEditMode && this.articleId
      ? this.articleService.update(this.articleId, articleData)
      : this.articleService.create(articleData);

    request.subscribe({
      next: () => {
        this.router.navigate(['/admin/articles']);
      },
      error: (err) => {
        console.error('Error saving article:', err);
        this.errorMessage = 'Failed to save article. Please try again.';
        this.isSubmitting = false;
      }
    });
  }

  loadCategories() {
    this.categoryService.getAll(CategoryType.Article).subscribe(cats => {
      this.categories = cats;
    });
  }
}

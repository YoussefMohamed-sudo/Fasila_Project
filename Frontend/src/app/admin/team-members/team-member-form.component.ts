import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { TeamMemberService } from '../../core/services/team-member.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
    selector: 'app-admin-team-member-form',
    standalone: true,
    imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule, TranslateModule],
    template: `
    <div class="admin-container">
      <header class="admin-header">
        <div class="header-text">
          <h1>{{ isEditMode ? ('ADMIN.EDIT_TEAM_MEMBER' | translate) : ('ADMIN.ADD_NEW_TEAM_MEMBER_TITLE' | translate) }}</h1>
          <p>{{ isEditMode ? ('ADMIN.UPDATE_TEAM_MEMBER_INFO' | translate) : ('ADMIN.FILL_TEAM_MEMBER_DETAILS' | translate) }}</p>
        </div>
        <button class="btn btn-outline" routerLink="/admin/team-members">{{ 'ADMIN.CANCEL' | translate }}</button>
      </header>

      <div class="card glass animate-slide-up">
        <form [formGroup]="memberForm" (ngSubmit)="onSubmit()" class="member-form">
          <div class="form-grid">
            <div class="form-main">
              <div class="form-row">
                <div class="form-group">
                  <label>{{ 'ADMIN.NAME_AR' | translate }}</label>
                  <input type="text" formControlName="nameAr" [placeholder]="'ADMIN.ENTER_NAME_AR' | translate">
                  <div class="error" *ngIf="memberForm.get('nameAr')?.touched && memberForm.get('nameAr')?.invalid">
                    {{ 'ADMIN.NAME_REQUIRED' | translate }}
                  </div>
                </div>
                <div class="form-group">
                  <label>{{ 'ADMIN.NAME_EN' | translate }}</label>
                  <input type="text" formControlName="nameEn" [placeholder]="'ADMIN.ENTER_NAME_EN' | translate">
                  <div class="error" *ngIf="memberForm.get('nameEn')?.touched && memberForm.get('nameEn')?.invalid">
                    {{ 'ADMIN.NAME_REQUIRED' | translate }}
                  </div>
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label>{{ 'ADMIN.ROLE_AR' | translate }}</label>
                  <input type="text" formControlName="roleAr" [placeholder]="'ADMIN.ENTER_ROLE_AR' | translate">
                </div>
                <div class="form-group">
                  <label>{{ 'ADMIN.ROLE_EN' | translate }}</label>
                  <input type="text" formControlName="roleEn" [placeholder]="'ADMIN.ENTER_ROLE_EN' | translate">
                </div>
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
                <label>{{ 'ADMIN.IMAGE' | translate }}</label>
                <div class="image-upload-box" (click)="fileInput.click()">
                  <img *ngIf="imageUrl" [src]="imageUrl" class="preview-img img-cover">
                  <div *ngIf="!imageUrl" class="upload-placeholder">
                    <span class="icon">📸</span>
                    <p>{{ 'ADMIN.CLICK_TO_UPLOAD' | translate }}</p>
                  </div>
                  <input #fileInput type="file" (change)="onFileSelected($event)" hidden accept="image/*">
                </div>
              </div>

              <div class="form-group checkbox-group">
                <label class="checkbox-label">
                  <input type="checkbox" formControlName="isActive">
                  {{ 'ADMIN.IS_ACTIVE' | translate }}
                </label>
              </div>

              <button type="submit" class="btn btn-primary btn-block" [disabled]="memberForm.invalid || isUploading || isSubmitting">
                {{ isEditMode ? ('ADMIN.UPDATE_TEAM_MEMBER' | translate) : ('ADMIN.CREATE_TEAM_MEMBER' | translate) }}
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
    .member-form { padding: 20px; }
    .form-grid { display: grid; grid-template-columns: 2fr 1fr; gap: 40px; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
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
      .preview-img { width: 100%; height: 100%; object-fit: cover; }
      .upload-placeholder { text-align: center; color: var(--text-light); .icon { font-size: 2rem; } }
    }
    .checkbox-group {
      display: flex; flex-direction: column; gap: 10px;
      .checkbox-label { display: flex; align-items: center; gap: 10px; font-weight: 600; cursor: pointer; }
    }
    .btn-block { width: 100%; padding: 15px; margin-top: 20px; }
    .error { color: #ef4444; font-size: 0.85rem; margin-top: 5px; }
    .error-message { color: #ef4444; margin-top: 15px; font-weight: 600; text-align: center; }
    @media (max-width: 992px) { .form-grid { grid-template-columns: 1fr; } .form-row { grid-template-columns: 1fr; } }
  `]
})
export class AdminTeamMemberFormComponent implements OnInit {
    memberForm: FormGroup;
    isEditMode = false;
    memberId: number | null = null;
    imageUrl: string = '';
    isUploading = false;
    isSubmitting = false;
    errorMessage = '';

    constructor(
        private fb: FormBuilder,
        private teamMemberService: TeamMemberService,
        private route: ActivatedRoute,
        private router: Router,
        private translate: TranslateService
    ) {
        this.memberForm = this.fb.group({
            nameAr: ['', Validators.required],
            nameEn: ['', Validators.required],
            roleAr: [''],
            roleEn: [''],
            displayOrder: [0],
            isActive: [true]
        });
    }

    ngOnInit(): void {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.isEditMode = true;
            this.memberId = +id;
            this.teamMemberService.getById(this.memberId).subscribe(member => {
                this.memberForm.patchValue(member);
                this.imageUrl = member.imageUrl || '';
            });
        }
    }

    onFileSelected(event: any) {
        const file = event.target.files[0];
        if (file) {
            this.isUploading = true;
            this.teamMemberService.uploadImage(file).subscribe({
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
        if (this.memberForm.invalid) return;

        this.isSubmitting = true;
        this.errorMessage = '';

        const memberData = {
            ...this.memberForm.value,
            imageUrl: this.imageUrl
        };

        const request = this.isEditMode && this.memberId
            ? this.teamMemberService.update(this.memberId, memberData)
            : this.teamMemberService.create(memberData);

        request.subscribe({
            next: () => {
                this.router.navigate(['/admin/team-members']);
            },
            error: (err) => {
                console.error('Error saving team member:', err);
                this.errorMessage = err.error?.message || err.message || 'Failed to save team member.';
                this.isSubmitting = false;
            }
        });
    }
}

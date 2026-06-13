import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { UserService } from '../../services/user.service';
import { UserRole } from '../../models';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-admin-user-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, TranslateModule],
  template: `
    <div class="admin-container">
      <header class="admin-header">
        <div class="header-text">
          <h1>{{ (isEditMode ? 'ADMIN.EDIT_USER_TITLE' : 'ADMIN.ADD_NEW_USER_TITLE') | translate }}</h1>
          <p>{{ (isEditMode ? 'ADMIN.UPDATE_USER_INFO' : 'ADMIN.FILL_USER_DETAILS') | translate }}</p>
        </div>
        <button class="btn btn-secondary" routerLink="/admin/users">{{ 'ADMIN.CANCEL' | translate }}</button>
      </header>

      <div class="form-card glass animate-fade-in">
        <form [formGroup]="userForm" (ngSubmit)="onSubmit()" class="admin-form">
          <div class="form-section">
            <h3 class="section-title">{{ 'ADMIN.USER_DETAILS' | translate }}</h3>
            
            <div class="form-grid">
              <div class="form-group">
                <label for="username">{{ 'AUTH.USERNAME' | translate }} *</label>
                <input type="text" id="username" formControlName="username" 
                       placeholder="{{ 'AUTH.USERNAME_PLACEHOLDER' | translate }}">
                <span class="error" *ngIf="submitted && f['username'].errors?.['required']">
                  {{ 'AUTH.USERNAME_REQUIRED' | translate }}
                </span>
              </div>

              <div class="form-group">
                <label for="email">{{ 'AUTH.EMAIL' | translate }} *</label>
                <input type="email" id="email" formControlName="email" 
                       placeholder="{{ 'AUTH.EMAIL_PLACEHOLDER' | translate }}">
                <span class="error" *ngIf="submitted && f['email'].errors?.['required']">
                  {{ 'AUTH.EMAIL_REQUIRED' | translate }}
                </span>
                <span class="error" *ngIf="submitted && f['email'].errors?.['email']">
                  {{ 'AUTH.EMAIL_INVALID' | translate }}
                </span>
              </div>

              <div class="form-group">
                <label for="password">{{ 'AUTH.PASSWORD' | translate }} {{ isEditMode ? '' : '*' }}</label>
                <input type="password" id="password" formControlName="password" 
                       placeholder="{{ 'AUTH.PASSWORD_PLACEHOLDER' | translate }}">
                <small class="hint" *ngIf="isEditMode">{{ 'ADMIN.PASSWORD_HINT' | translate }}</small>
                <span class="error" *ngIf="submitted && !isEditMode && f['password'].errors?.['required']">
                  {{ 'AUTH.PASSWORD_REQUIRED' | translate }}
                </span>
              </div>

              <div class="form-group" *ngIf="isEditMode">
                <label for="isActive">{{ 'ADMIN.STATUS' | translate }}</label>
                <div class="checkbox-group">
                  <input type="checkbox" id="isActive" formControlName="isActive">
                  <span>{{ (f['isActive'].value ? 'ADMIN.ACTIVE' : 'ADMIN.INACTIVE') | translate }}</span>
                </div>
              </div>

              <div class="form-group">
                <label for="role">{{ 'ADMIN.ROLE' | translate }} *</label>
                <select id="role" formControlName="role">
                  <option [value]="UserRole.Admin">{{ 'ADMIN.ROLE_ADMIN' | translate }}</option>
                  <option [value]="UserRole.Editor">{{ 'ADMIN.ROLE_EDITOR' | translate }}</option>
                  <option [value]="UserRole.Viewer">{{ 'ADMIN.ROLE_VIEWER' | translate }}</option>
                </select>
                <span class="error" *ngIf="submitted && f['role'].errors?.['required']">
                  {{ 'ADMIN.ROLE_REQUIRED' | translate }}
                </span>
              </div>
            </div>
          </div>

          <div class="form-actions">
            <button type="button" class="btn btn-secondary" routerLink="/admin/users">
              {{ 'ADMIN.CANCEL' | translate }}
            </button>
            <button type="submit" class="btn btn-primary" [disabled]="loading">
              {{ (loading ? 'CONTACT.SENDING' : (isEditMode ? 'ADMIN.UPDATE_USER' : 'ADMIN.CREATE_USER')) | translate }}
            </button>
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
    .form-card {
      background: white;
      border-radius: 15px;
      padding: 30px;
      box-shadow: 0 10px 25px rgba(0,0,0,0.05);
    }
    .admin-form {
      .form-section {
        margin-bottom: 30px;
        .section-title {
          font-size: 1.2rem;
          margin-bottom: 20px;
          padding-bottom: 10px;
          border-bottom: 2px solid #f1f5f9;
          color: var(--primary-dark);
        }
      }
    }
    .form-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 20px;
      @media (max-width: 768px) { grid-template-columns: 1fr; }
    }
    .form-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
      label { font-weight: 600; color: #475569; }
      input, select {
        padding: 12px;
        border: 1px solid #e2e8f0;
        border-radius: 8px;
        font-family: inherit;
        transition: var(--transition);
        &:focus { border-color: var(--primary-color); outline: none; box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.1); }
      }
      .error { color: #ef4444; font-size: 0.8rem; margin-top: 4px; }
      .hint { color: #64748b; font-size: 0.8rem; margin-top: 4px; }
    }
    .checkbox-group {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 0;
      input[type="checkbox"] { width: 20px; height: 20px; cursor: pointer; }
      span { font-weight: 600; color: #475569; }
    }
    .form-actions {
      display: flex;
      justify-content: flex-end;
      gap: 15px;
      margin-top: 30px;
      padding-top: 20px;
      border-top: 1px solid #f1f5f9;
    }
    .btn {
      padding: 12px 25px;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      transition: var(--transition);
      border: none;
      &.btn-primary { background: var(--primary-color); color: white; &:hover { background: var(--primary-dark); } }
      &.btn-secondary { background: #f1f5f9; color: #475569; &:hover { background: #e2e8f0; } }
      &:disabled { opacity: 0.7; cursor: not-allowed; }
    }
  `]
})
export class AdminUserFormComponent implements OnInit {
  userForm: FormGroup;
  isEditMode = false;
  userId: number | null = null;
  loading = false;
  submitted = false;
  UserRole = UserRole;

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private route: ActivatedRoute,
    private router: Router,
    private translate: TranslateService
  ) {
    this.userForm = this.fb.group({
      username: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', []],
      role: [UserRole.Viewer, [Validators.required]],
      isActive: [true]
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.userId = +id;
      this.loadUser(this.userId);
      this.userForm.get('password')?.setValidators([]);
    } else {
      this.userForm.get('password')?.setValidators([Validators.required]);
    }
    this.userForm.get('password')?.updateValueAndValidity();
  }

  get f() { return this.userForm.controls; }

  loadUser(id: number) {
    this.loading = true;
    this.userService.getById(id).subscribe({
      next: (user) => {
        this.userForm.patchValue({
          username: user.username,
          email: user.email,
          role: user.role,
          isActive: user.isActive
        });
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading user', err);
        this.loading = false;
        alert(`Error loading user: ${err.message || 'Unknown error'}`);
      }
    });
  }

  onSubmit() {
    this.submitted = true;
    if (this.userForm.invalid) return;

    this.loading = true;
    const userData = {
      ...this.userForm.value,
      role: Number(this.userForm.value.role)
    };

    // Clean data: if editing and password is empty, remove it
    if (this.isEditMode && !userData.password) {
      delete userData.password;
    }

    const request = this.isEditMode && this.userId
      ? this.userService.update(this.userId, userData)
      : this.userService.create(userData);

    request.subscribe({
      next: () => {
        this.router.navigate(['/admin/users']);
      },
      error: (err) => {
        console.error('Error saving user', err);
        this.loading = false;
        const msg = err.error?.message || err.error || 'Unknown error occurred';
        alert(`${this.translate.instant('CONTACT.ERROR_MSG')}: ${typeof msg === 'string' ? msg : JSON.stringify(msg)}`);
      }
    });
  }
}

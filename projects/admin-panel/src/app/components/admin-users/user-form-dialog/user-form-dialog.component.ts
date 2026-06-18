import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

export type UserDialogMode = 'create' | 'edit';

export interface UserDialogData {
  mode: UserDialogMode;
  user?: any;
}

export interface UserDialogResult {
  mode: UserDialogMode;
  payload: {
    name: string;
    email: string;
    phone: string;
    password?: string;
    role: 'user' | 'admin';
    status: 'active' | 'inactive';
    contact?: string;
  };
}

@Component({
  selector: 'app-user-form-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule
  ],
  templateUrl: './user-form-dialog.component.html',
  styleUrls: ['./user-form-dialog.component.scss']
})
export class UserFormDialogComponent {
  form: FormGroup;
  mode: UserDialogMode;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<UserFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: UserDialogData
  ) {
    this.mode = data.mode;
    const u = data.user || {};

    this.form = this.fb.group({
      name: [u.name || '', [Validators.required, Validators.minLength(2)]],
      email: [u.email || '', [Validators.required, Validators.email]],
      phone: [u.phone || '', [Validators.required, Validators.minLength(8)]],
      password: ['', this.mode === 'create' ? [Validators.required, Validators.minLength(6)] : []],
      role: [u.role || 'user', [Validators.required]],
      status: [u.status || 'active', [Validators.required]],
      contact: [u.contact || '']
    });

    if (this.mode !== 'create') {
      this.form.get('password')?.disable();
    }
  }

  cancel(): void {
    this.dialogRef.close(null);
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();

    const payload: any = {
      name: raw.name,
      email: raw.email,
      phone: raw.phone,
      role: raw.role,
      status: raw.status,
      contact: raw.contact
    };

    if (this.mode === 'create') {
      payload.password = raw.password;
    }

    const result: UserDialogResult = {
      mode: this.mode,
      payload
    };

    this.dialogRef.close(result);
  }
}

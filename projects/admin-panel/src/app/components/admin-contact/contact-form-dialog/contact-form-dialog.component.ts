import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

export type ContactDialogMode = 'create' | 'edit';

export interface ContactDialogData {
  mode: ContactDialogMode;
  item?: any;
}

export interface ContactDialogResult {
  mode: ContactDialogMode;
  payload: any;
}

@Component({
  selector: 'app-contact-form-dialog',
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
  templateUrl: './contact-form-dialog.component.html',
  styleUrls: ['./contact-form-dialog.component.scss']
})
export class ContactFormDialogComponent {
  mode: ContactDialogMode;
  form: FormGroup;

  statuses = ['pending', 'in-progress', 'completed', 'closed'];
  priorities = ['low', 'medium', 'high', 'urgent'];

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<ContactFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ContactDialogData
  ) {
    this.mode = data.mode;
    const item = data.item || {};

    this.form = this.fb.group({
      name: [item.name || '', [Validators.required, Validators.minLength(2)]],
      email: [item.email || '', [Validators.required, Validators.email]],
      phone: [item.phone || '', [Validators.required]],
      subject: [item.subject || '', [Validators.required]],
      message: [item.message || '', [Validators.required, Validators.minLength(5)]],
      status: [item.status || 'pending', [Validators.required]],
      priority: [item.priority || 'medium', [Validators.required]]
    });
  }

  cancel(): void {
    this.dialogRef.close(null);
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const payload = this.form.value;
    const result: ContactDialogResult = {
      mode: this.mode,
      payload: {
        name: payload.name,
        email: payload.email,
        phone: payload.phone,
        subject: payload.subject,
        message: payload.message,
        status: payload.status,
        priority: payload.priority
      }
    };

    this.dialogRef.close(result);
  }
}

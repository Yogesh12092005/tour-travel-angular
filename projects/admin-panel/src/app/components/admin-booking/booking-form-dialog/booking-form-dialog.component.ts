import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

export type BookingDialogMode = 'edit';

export interface BookingDialogData {
  mode: BookingDialogMode;
  item?: any;
}

export interface BookingDialogResult {
  mode: BookingDialogMode;
  payload: any;
}

@Component({
  selector: 'app-booking-form-dialog',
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
  templateUrl: './booking-form-dialog.component.html',
  styleUrls: ['./booking-form-dialog.component.scss']
})
export class BookingFormDialogComponent {
  mode: BookingDialogMode;
  form: FormGroup;

  statuses = ['pending', 'confirmed', 'cancelled', 'completed'];
  paymentStatuses = ['pending', 'paid', 'failed', 'refunded'];

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<BookingFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: BookingDialogData
  ) {
    this.mode = data.mode;

    const item = data.item || {};
    const contact = item.contactInfo || {};

    console.log('BookingFormDialog - Initial item:', item);
    console.log('BookingFormDialog - paymentStatus from item:', item.paymentStatus);

    this.form = this.fb.group({
      name: [item.name || contact.name || '', [Validators.required, Validators.minLength(2)]],
      email: [item.email || contact.email || '', [Validators.required, Validators.email]],
      phone: [item.phone || contact.phone || '', [Validators.required]],
      subject: [item.subject || '', [Validators.required, Validators.minLength(3)]],
      message: [item.message || ''],
      travelDate: [this.toDateInput(item.travelDate), [Validators.required]],
      travelers: [item.travelers ?? 1, [Validators.required, Validators.min(1)]],
      status: [item.status || 'pending', [Validators.required]],
      paymentStatus: [item.paymentStatus || 'pending'],
      travelMethod: [item.travelMethod || ''],
      specialRequests: [item.specialRequests || '']
    });

    console.log('BookingFormDialog - Form initialized with paymentStatus:', this.form.value.paymentStatus);
  }

  cancel(): void {
    this.dialogRef.close(null);
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.value;

    console.log('BookingFormDialog - Saving form values:', v);
    console.log('BookingFormDialog - paymentStatus being saved:', v.paymentStatus);

    const result: BookingDialogResult = {
      mode: this.mode,
      payload: {
        status: v.status,
        paymentStatus: v.paymentStatus,
        travelDate: v.travelDate,
        travelers: Number(v.travelers),
        subject: v.subject,
        message: v.message || '',
        travelMethod: v.travelMethod || '',
        specialRequests: v.specialRequests || '',
        contactInfo: {
          name: v.name,
          email: v.email,
          phone: v.phone
        }
      }
    };

    console.log('BookingFormDialog - Result payload:', result.payload);

    this.dialogRef.close(result);
  }

  private toDateInput(value: any): string {
    if (!value) return '';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '';

    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }
}

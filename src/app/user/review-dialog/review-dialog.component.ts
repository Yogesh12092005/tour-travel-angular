import { Component, Inject, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { finalize, timeout } from 'rxjs/operators';
import { ApiService } from '../../services/api';

export interface ReviewDialogData {
  packageId: string;
  bookingId?: string;
  packageTitle?: string;
}

@Component({
  selector: 'app-review-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  templateUrl: './review-dialog.component.html',
  styleUrls: ['./review-dialog.component.scss']
})
export class ReviewDialogComponent {
  private fb = inject(FormBuilder);

  readonly stars = [1, 2, 3, 4, 5];
  submitting = false;

  form = this.fb.group({
    rating: [0, [Validators.required, Validators.min(1), Validators.max(5)]],
    comment: ['']
  });

  constructor(
    private apiService: ApiService,
    private snackBar: MatSnackBar,
    private dialogRef: MatDialogRef<ReviewDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ReviewDialogData
  ) {}

  setRating(value: number): void {
    this.form.patchValue({ rating: value });
  }

  isFilled(star: number): boolean {
    return (this.form.value.rating || 0) >= star;
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting = true;
    const rating = Number(this.form.value.rating || 0);
    const comment = (this.form.value.comment || '').toString();

    this.apiService
      .createReview({
        packageId: this.data.packageId,
        bookingId: this.data.bookingId,
        rating,
        comment
      })
      .pipe(
        timeout(15000),
        finalize(() => {
          this.submitting = false;
        })
      )
      .subscribe({
        next: () => {
          this.snackBar.open('Review submitted for approval', 'Close', { duration: 3000 });
          this.dialogRef.close({ submitted: true });
        },
        error: (err) => {
          const msg = err?.error?.message || err?.message || 'Failed to submit review';
          this.snackBar.open(msg, 'Close', { duration: 5000 });
        }
      });
  }

  close(): void {
    this.dialogRef.close(null);
  }
}

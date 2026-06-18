import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { NavigationEnd, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { ApiService } from '../../services/api.service';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';

type ReviewStatus = 'pending' | 'approved' | 'blocked';

@Component({
  selector: 'app-admin-reviews',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatIconModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatTableModule,
    MatSnackBarModule,
    MatDialogModule
  ],
  templateUrl: './admin-reviews.component.html',
  styleUrls: ['./admin-reviews.component.scss']
})
export class AdminReviewsComponent implements OnInit, OnDestroy {
  displayedColumns = ['package', 'user', 'rating', 'status', 'createdAt', 'actions'];
  dataSource = new MatTableDataSource<any>([]);
  statusControl = new FormControl<string>('pending', { nonNullable: true });
  loading = false;
  private destroy$ = new Subject<void>();

  constructor(
    private apiService: ApiService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.load();

    this.statusControl.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.load();
    });

    this.router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        if (this.router.url.startsWith('/dashboard/reviews')) {
          this.load();
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private mapRow(row: any): any {
    return {
      ...row,
      packageTitle: row?.package?.title || '',
      userName: row?.user?.name || '',
      userEmail: row?.user?.email || ''
    };
  }

  getStars(rating: number): number[] {
    const r = Number(rating) || 0;
    const filled = Math.max(0, Math.min(5, Math.floor(r)));
    return Array(filled).fill(0);
  }

  getEmptyStars(rating: number): number[] {
    const r = Number(rating) || 0;
    const filled = Math.max(0, Math.min(5, Math.floor(r)));
    return Array(5 - filled).fill(0);
  }

  load(): void {
    this.loading = true;
    const status = this.statusControl.value;
    const statusParam = status === 'all' ? undefined : status;

    this.apiService.getReviews(statusParam).subscribe({
      next: (reviews) => {
        this.dataSource.data = (reviews || []).map(r => this.mapRow(r));
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        const msg = err?.error?.message || err?.message || 'Failed to load reviews';
        const statusText = err?.status ? ` (${err.status})` : '';
        this.snackBar.open(`${msg}${statusText}`, 'Close', { duration: 5000, panelClass: ['error-snackbar'] });
        console.error('Failed to load reviews:', err);
      }
    });
  }

  setStatus(row: any, status: ReviewStatus): void {
    const id = row?._id || row?.id;
    if (!id) return;

    this.apiService.updateReviewStatus(id, status).subscribe({
      next: () => {
        this.snackBar.open('Review updated', 'Close', { duration: 3000, panelClass: ['success-snackbar'] });
        this.load();
      },
      error: (err) => {
        const msg = err?.error?.message || err?.message || 'Failed to update review';
        this.snackBar.open(msg, 'Close', { duration: 4500, panelClass: ['error-snackbar'] });
      }
    });
  }

  delete(row: any): void {
    const id = row?._id || row?.id;
    if (!id) return;

    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete review',
        message: `Are you sure you want to delete the review for ${row?.packageTitle || 'this package'}?`,
        confirmText: 'Delete',
        cancelText: 'Cancel',
        icon: 'delete'
      }
    });

    ref.afterClosed().subscribe((confirmed: boolean) => {
      if (!confirmed) return;

      this.apiService.deleteReview(id).subscribe({
        next: () => {
          this.snackBar.open('Review deleted', 'Close', { duration: 3000, panelClass: ['success-snackbar'] });
          this.load();
        },
        error: (err) => {
          const msg = err?.error?.message || err?.message || 'Failed to delete review';
          this.snackBar.open(msg, 'Close', { duration: 4500, panelClass: ['error-snackbar'] });
        }
      });
    });
  }
}

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { NavigationEnd, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { ApiService } from '../../services/api.service';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';
import { PackageFormDialogComponent, PackageDialogResult } from './package-form-dialog/package-form-dialog.component';

@Component({
  selector: 'app-admin-packages',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatTableModule,
    MatDialogModule,
    MatSnackBarModule
  ],
  templateUrl: './admin-packages.component.html',
  styleUrls: ['./admin-packages.component.scss']
})
export class AdminPackagesComponent implements OnInit, OnDestroy {
  displayedColumns = ['title', 'category', 'price', 'rating', 'reviews', 'available', 'actions'];
  dataSource = new MatTableDataSource<any>([]);
  filterControl = new FormControl<string>('', { nonNullable: true });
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
    this.filterControl.valueChanges.subscribe(value => {
      this.dataSource.filter = (value || '').trim().toLowerCase();
    });

    // Reload data when navigating to this component (handles route reuse)
    this.router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        if (this.router.url.startsWith('/dashboard/packages')) {
          this.load();
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private getId(row: any): string {
    return row?._id || row?.id;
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
    this.apiService.getAdminPackages().subscribe({
      next: (packages) => {
        this.dataSource.data = packages || [];
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        const msg = err?.error?.message || err?.message || 'Failed to load packages';
        const status = err?.status ? ` (${err.status})` : '';
        this.snackBar.open(`${msg}${status}`, 'Close', { duration: 5000, panelClass: ['error-snackbar'] });
        console.error('Failed to load admin packages:', err);
      }
    });
  }

  add(): void {
    const ref = this.dialog.open(PackageFormDialogComponent, {
      data: { mode: 'create' }
    });

    ref.afterClosed().subscribe((result: PackageDialogResult | null) => {
      if (!result) return;
      this.apiService.createPackage(result.payload).subscribe({
        next: () => {
          this.snackBar.open('Package created', 'Close', { duration: 3000, panelClass: ['success-snackbar'] });
          this.load();
        },
        error: (err) => {
          const msg = err?.error?.message || 'Failed to create package';
          this.snackBar.open(msg, 'Close', { duration: 4500, panelClass: ['error-snackbar'] });
        }
      });
    });
  }

  edit(row: any): void {
    const ref = this.dialog.open(PackageFormDialogComponent, {
      data: { mode: 'edit', item: row }
    });

    ref.afterClosed().subscribe((result: PackageDialogResult | null) => {
      if (!result) return;
      this.apiService.updatePackage(this.getId(row), result.payload).subscribe({
        next: () => {
          this.snackBar.open('Package updated', 'Close', { duration: 3000, panelClass: ['success-snackbar'] });
          this.load();
        },
        error: (err) => {
          const msg = err?.error?.message || 'Failed to update package';
          this.snackBar.open(msg, 'Close', { duration: 4500, panelClass: ['error-snackbar'] });
        }
      });
    });
  }

  delete(row: any): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete package',
        message: `Are you sure you want to delete ${row?.title || 'this package'}?`,
        confirmText: 'Delete',
        cancelText: 'Cancel',
        icon: 'delete'
      }
    });

    ref.afterClosed().subscribe((confirmed: boolean) => {
      if (!confirmed) return;
      this.apiService.deletePackage(this.getId(row)).subscribe({
        next: () => {
          this.snackBar.open('Package deleted', 'Close', { duration: 3000, panelClass: ['success-snackbar'] });
          this.load();
        },
        error: (err) => {
          const msg = err?.error?.message || 'Failed to delete package';
          this.snackBar.open(msg, 'Close', { duration: 4500, panelClass: ['error-snackbar'] });
        }
      });
    });
  }
}

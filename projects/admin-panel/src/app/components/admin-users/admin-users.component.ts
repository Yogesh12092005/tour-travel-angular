import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { NavigationEnd, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { ApiService } from '../../services/api.service';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';
import { UserFormDialogComponent, UserDialogResult } from './user-form-dialog/user-form-dialog.component';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatTableModule,
    MatDialogModule,
    MatSnackBarModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './admin-users.component.html',
  styleUrls: ['./admin-users.component.scss']
})
export class AdminUsersComponent implements OnInit, OnDestroy {
  displayedColumns = ['name', 'email', 'phone', 'role', 'status', 'actions'];
  dataSource = new MatTableDataSource<any>([]);
  filterControl = new FormControl<string>('', { nonNullable: true });
  loading = false;
  private destroy$ = new Subject<void>();

  constructor(
    private apiService: ApiService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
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
        if (this.router.url.startsWith('/dashboard/users')) {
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

  load(): void {
    this.loading = true;
    this.apiService.getUsers().subscribe({
      next: (users) => {
        this.dataSource.data = users || [];
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        const msg = err?.error?.message || err?.message || 'Failed to load users';
        const status = err?.status ? ` (${err.status})` : '';
        this.snackBar.open(`${msg}${status}`, 'Close', { duration: 5000, panelClass: ['error-snackbar'] });
        console.error('Failed to load admin users:', err);
      }
    });
  }

  add(): void {
    const ref = this.dialog.open(UserFormDialogComponent, {
      data: { mode: 'create' }
    });

    ref.afterClosed().subscribe((result: UserDialogResult | null) => {
      if (!result) return;
      this.apiService.createUser(result.payload as any).subscribe({
        next: () => {
          this.snackBar.open('User created successfully', 'Close', { duration: 3000, panelClass: ['success-snackbar'] });
          this.load();
        },
        error: (err) => {
          const msg = err?.error?.message || 'Failed to create user';
          this.snackBar.open(msg, 'Close', { duration: 4500, panelClass: ['error-snackbar'] });
        }
      });
    });
  }

  edit(row: any): void {
    const ref = this.dialog.open(UserFormDialogComponent, {
      data: { mode: 'edit', user: row }
    });

    ref.afterClosed().subscribe((result: UserDialogResult | null) => {
      if (!result) return;
      const id = this.getId(row);
      this.apiService.updateUser(id, result.payload as any).subscribe({
        next: () => {
          this.snackBar.open('User updated successfully', 'Close', { duration: 3000, panelClass: ['success-snackbar'] });
          this.load();
        },
        error: (err) => {
          const msg = err?.error?.message || 'Failed to update user';
          this.snackBar.open(msg, 'Close', { duration: 4500, panelClass: ['error-snackbar'] });
        }
      });
    });
  }

  delete(row: any): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete user',
        message: `Are you sure you want to delete ${row?.name || 'this user'}?`,
        confirmText: 'Delete',
        cancelText: 'Cancel',
        icon: 'delete'
      }
    });

    ref.afterClosed().subscribe((confirmed: boolean) => {
      if (!confirmed) return;
      const id = this.getId(row);
      this.apiService.deleteUser(id).subscribe({
        next: () => {
          this.snackBar.open('User deleted', 'Close', { duration: 3000, panelClass: ['success-snackbar'] });
          this.load();
        },
        error: (err) => {
          const msg = err?.error?.message || 'Failed to delete user';
          this.snackBar.open(msg, 'Close', { duration: 4500, panelClass: ['error-snackbar'] });
        }
      });
    });
  }
}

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
import { ContactFormDialogComponent, ContactDialogResult } from './contact-form-dialog/contact-form-dialog.component';

@Component({
  selector: 'app-admin-contact',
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
  templateUrl: './admin-contact.component.html',
  styleUrls: ['./admin-contact.component.scss']
})
export class AdminContactComponent implements OnInit, OnDestroy {
  displayedColumns = ['name', 'email', 'subject', 'status', 'priority', 'createdAt', 'actions'];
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
        if (this.router.url.startsWith('/dashboard/contact')) {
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
    this.apiService.getContacts().subscribe({
      next: (contacts) => {
        this.dataSource.data = contacts || [];
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        const msg = err?.error?.message || err?.message || 'Failed to load contacts';
        const status = err?.status ? ` (${err.status})` : '';
        this.snackBar.open(`${msg}${status}`, 'Close', { duration: 5000, panelClass: ['error-snackbar'] });
        console.error('Failed to load admin contacts:', err);
      }
    });
  }

  add(): void {
    const ref = this.dialog.open(ContactFormDialogComponent, {
      data: { mode: 'create' }
    });

    ref.afterClosed().subscribe((result: ContactDialogResult | null) => {
      if (!result) return;
      this.apiService.createContact(result.payload).subscribe({
        next: () => {
          this.snackBar.open('Contact created', 'Close', { duration: 3000, panelClass: ['success-snackbar'] });
          this.load();
        },
        error: (err) => {
          const msg = err?.error?.message || 'Failed to create contact';
          this.snackBar.open(msg, 'Close', { duration: 4500, panelClass: ['error-snackbar'] });
        }
      });
    });
  }

  edit(row: any): void {
    const ref = this.dialog.open(ContactFormDialogComponent, {
      data: { mode: 'edit', item: row }
    });

    ref.afterClosed().subscribe((result: ContactDialogResult | null) => {
      if (!result) return;
      this.apiService.updateContact(this.getId(row), result.payload).subscribe({
        next: () => {
          this.snackBar.open('Contact updated', 'Close', { duration: 3000, panelClass: ['success-snackbar'] });
          this.load();
        },
        error: (err) => {
          const msg = err?.error?.message || 'Failed to update contact';
          this.snackBar.open(msg, 'Close', { duration: 4500, panelClass: ['error-snackbar'] });
        }
      });
    });
  }

  delete(row: any): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete contact',
        message: `Are you sure you want to delete ${row?.subject || 'this contact'}?`,
        confirmText: 'Delete',
        cancelText: 'Cancel',
        icon: 'delete'
      }
    });

    ref.afterClosed().subscribe((confirmed: boolean) => {
      if (!confirmed) return;
      this.apiService.deleteContact(this.getId(row)).subscribe({
        next: () => {
          this.snackBar.open('Contact deleted', 'Close', { duration: 3000, panelClass: ['success-snackbar'] });
          this.load();
        },
        error: (err) => {
          const msg = err?.error?.message || 'Failed to delete contact';
          this.snackBar.open(msg, 'Close', { duration: 4500, panelClass: ['error-snackbar'] });
        }
      });
    });
  }
}

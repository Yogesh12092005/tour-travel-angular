import { Component, OnDestroy, OnInit } from '@angular/core';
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
import { MatTooltipModule } from '@angular/material/tooltip';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { NavigationEnd, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { ApiService } from '../../services/api.service';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';
import { BookingDialogResult, BookingFormDialogComponent } from './booking-form-dialog/booking-form-dialog.component';

@Component({
  selector: 'app-admin-booking',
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
    MatSnackBarModule,
    MatTooltipModule
  ],
  templateUrl: './admin-booking.component.html',
  styleUrls: ['./admin-booking.component.scss']
})
export class AdminBookingComponent implements OnInit, OnDestroy {
  displayedColumns = ['name', 'email', 'subject', 'travelDate', 'travelers', 'status', 'paymentStatus', 'createdAt', 'actions'];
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

    this.router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        if (this.router.url.startsWith('/dashboard/booking')) {
          this.load();
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private mapRow(row: any): any {
    const contact = row?.contactInfo || {};
    return {
      ...row,
      name: row?.name || contact?.name || '',
      email: row?.email || contact?.email || '',
      phone: row?.phone || contact?.phone || '',
      subject: row?.subject || '',
      message: row?.message || '',
      travelMethod: row?.travelMethod || '',
      specialRequests: row?.specialRequests || '',
      travelers: row?.travelers,
      travelDate: row?.travelDate,
      status: row?.status,
      paymentStatus: row?.paymentStatus || 'pending',
      createdAt: row?.createdAt
    };
  }

  private getId(row: any): string {
    return row?._id || row?.id;
  }

  load(): void {
    this.loading = true;
    this.apiService.getBookings().subscribe({
      next: (bookings) => {
        const list = (bookings || []).map(b => this.mapRow(b));
        this.dataSource.data = list;
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        const msg = err?.error?.message || err?.message || 'Failed to load bookings';
        const status = err?.status ? ` (${err.status})` : '';
        this.snackBar.open(`${msg}${status}`, 'Close', { duration: 5000, panelClass: ['error-snackbar'] });
        console.error('Failed to load admin bookings:', err);
      }
    });
  }

  getPaymentStatus(booking: any): string {
    // Get payment status directly from booking record
    return booking?.paymentStatus || 'pending';
  }

  getPaymentStatusClass(status: string): string {
    switch (status?.toLowerCase()) {
      case 'paid':
      case 'success':
        return 'badge-success';
      case 'refunded':
      case 'failed':
        return 'badge-failed';
      case 'pending':
      default:
        return 'badge-pending';
    }
  }

  // Add refresh method for manual refresh
  refreshPaymentData(): void {
    console.log('Refreshing booking data...');
    this.load();
  }

  edit(row: any): void {
    console.log('AdminBookingComponent - Opening edit dialog for row:', row);
    console.log('AdminBookingComponent - Current paymentStatus in row:', row.paymentStatus);
    
    const ref = this.dialog.open(BookingFormDialogComponent, {
      data: { mode: 'edit', item: row }
    });

    ref.afterClosed().subscribe((result: BookingDialogResult | null) => {
      if (!result) return;

      console.log('AdminBookingComponent - Dialog result:', result);
      console.log('AdminBookingComponent - Payload to update:', result.payload);
      console.log('AdminBookingComponent - paymentStatus in payload:', result.payload.paymentStatus);

      this.apiService.updateBooking(this.getId(row), result.payload).subscribe({
        next: (response) => {
          console.log('AdminBookingComponent - Update response:', response);
          this.snackBar.open('Booking updated', 'Close', { duration: 3000, panelClass: ['success-snackbar'] });
          this.load();
        },
        error: (err) => {
          console.error('AdminBookingComponent - Update error:', err);
          const msg = err?.error?.message || 'Failed to update booking';
          this.snackBar.open(msg, 'Close', { duration: 4500, panelClass: ['error-snackbar'] });
        }
      });
    });
  }

  delete(row: any): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete booking',
        message: `Are you sure you want to delete the booking for ${row?.name || 'this customer'}?`,
        confirmText: 'Delete',
        cancelText: 'Cancel',
        icon: 'delete'
      }
    });

    ref.afterClosed().subscribe((confirmed: boolean) => {
      if (!confirmed) return;

      this.apiService.deleteBooking(this.getId(row)).subscribe({
        next: () => {
          this.snackBar.open('Booking deleted', 'Close', { duration: 3000, panelClass: ['success-snackbar'] });
          this.load();
        },
        error: (err) => {
          const msg = err?.error?.message || 'Failed to delete booking';
          this.snackBar.open(msg, 'Close', { duration: 4500, panelClass: ['error-snackbar'] });
        }
      });
    });
  }
}

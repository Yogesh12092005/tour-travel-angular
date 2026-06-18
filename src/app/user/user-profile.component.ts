import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatTabsModule } from '@angular/material/tabs';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { ApiService } from '../services/api';
import { Booking } from '../models/booking';
import { finalize, timeout } from 'rxjs/operators';
import { ReviewDialogComponent } from './review-dialog/review-dialog.component';

export interface UserProfile {
  _id: string;
  fullName: string;
  email: string;
  mobile: string;
  createdAt: string;
  lastLogin: string;
  totalBookings: number;
}

@Component({
  selector: 'app-user-profile',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatSelectModule,
    MatTableModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatTabsModule,
    MatChipsModule,
    MatDialogModule,
    MatTooltipModule
  ],
  templateUrl: './user-profile.html',
  styleUrl: './user-profile.scss'
})
export class UserProfileComponent implements OnInit {
  selectedTab = 0;
  loading = true;
  saving = false;
  currentUser: UserProfile | null = null;
  userBookings: Booking[] = [];
  private reviewedPackageIds = new Set<string>();
  displayedColumns: string[] = ['packageTitle', 'travelDate', 'travelers', 'totalPrice', 'status', 'actions'];
  
  // Profile Form
  profileForm: FormGroup;
  isEditingProfile = false;

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private router: Router,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {
    this.profileForm = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      mobile: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]]
    });
  }

  isReviewed(booking: Booking): boolean {
    const anyBooking: any = booking as any;
    const pkgId = anyBooking?.packageId || anyBooking?.package?._id || anyBooking?.package;
    return pkgId ? this.reviewedPackageIds.has(pkgId) : false;
  }

  openReviewDialog(booking: Booking): void {
    const anyBooking: any = booking as any;
    const pkgId = anyBooking?.packageId || anyBooking?.package?._id || anyBooking?.package;
    const bookingId = anyBooking?._id || anyBooking?.id;

    if (!pkgId) {
      this.snackBar.open('Package details not available for this booking', 'Close', { duration: 3500 });
      return;
    }

    const ref = this.dialog.open(ReviewDialogComponent, {
      data: {
        packageId: pkgId,
        bookingId,
        packageTitle: anyBooking?.packageTitle || anyBooking?.package?.title
      }
    });

    ref.afterClosed().subscribe((result: any) => {
      if (result?.submitted) {
        this.reviewedPackageIds.add(pkgId);
      }
    });
  }

  ngOnInit(): void {
    this.loadUserData();
  }

  private normalizeUser(userData: any): UserProfile {
    const id = userData?.id || userData?._id || userData?.userId || '';
    const fullName = userData?.fullName || userData?.name || '';
    const email = userData?.email || '';
    const mobile = userData?.mobile || userData?.phone || '';

    return {
      _id: id,
      fullName,
      email,
      mobile,
      createdAt: userData?.createdAt || new Date().toISOString(),
      lastLogin: userData?.lastLogin || new Date().toISOString(),
      totalBookings: userData?.totalBookings || 0
    };
  }

  loadUserData(): void {
    this.loading = true;
    
    // Get current user from API
    this.apiService.getCurrentUser()
      .pipe(
        timeout(15000),
        finalize(() => {
          this.loading = false;
        })
      )
      .subscribe({
        next: (userData) => {
          const rawUser = userData?.user ?? userData;
          this.currentUser = this.normalizeUser(rawUser);
          this.profileForm.patchValue({
            fullName: this.currentUser.fullName,
            email: this.currentUser.email,
            mobile: this.currentUser.mobile
          });
          this.apiService.linkMyBookings().subscribe({
            next: () => this.loadUserBookings(),
            error: () => this.loadUserBookings()
          });
          this.loadMyReviews();
        },
        error: (error) => {
          console.error('Error loading user data:', error);
          // Fallback to localStorage if API fails
          const localUserData = this.apiService.getCurrentUserData();
          if (localUserData) {
            this.currentUser = this.normalizeUser(localUserData);
            this.profileForm.patchValue({
              fullName: this.currentUser.fullName,
              email: this.currentUser.email,
              mobile: this.currentUser.mobile
            });
            this.apiService.linkMyBookings().subscribe({
              next: () => this.loadUserBookings(),
              error: () => this.loadUserBookings()
            });
            this.loadMyReviews();
          } else {
            this.router.navigate(['/login']);
          }
        }
      });
  }

  private loadMyReviews(): void {
    this.apiService.getMyReviews().subscribe({
      next: (reviews) => {
        const ids = new Set<string>();
        (reviews || []).forEach((r: any) => {
          const pkg = r?.package;
          const id = pkg?._id || r?.packageId || r?.package;
          if (id) ids.add(id);
        });
        this.reviewedPackageIds = ids;
      },
      error: () => {
        // ignore
      }
    });
  }

  loadUserBookings(): void {
    console.log('[UserProfile] Loading user bookings...');
    this.apiService.getMyBookings().subscribe({
      next: (bookings) => {
        console.log('[UserProfile] Bookings loaded:', bookings);
        this.userBookings = (bookings || []).map((b: any) => {
            const pkg = b?.package;
            const pkgTitle = pkg?.title || b?.packageTitle || b?.subject || '';
            const totalRaw = b?.totalAmount ?? b?.totalPrice ?? b?.total ?? 0;
            const total = typeof totalRaw === 'string'
              ? Number(totalRaw.replace(/[^0-9.-]/g, ''))
              : Number(totalRaw);

            return {
              ...b,
              packageTitle: pkgTitle,
              totalPrice: Number.isFinite(total) ? total : 0,
              packageId: pkg?._id || b?.packageId || b?.package
            };
          });
        if (this.currentUser) {
          this.currentUser = {
            ...this.currentUser,
            totalBookings: Array.isArray(bookings) ? bookings.length : 0
          };
          this.apiService.setCurrentUser(this.currentUser);
        }
      },
      error: (error) => {
        console.error('[UserProfile] Error loading bookings:', error);
        console.error('[UserProfile] Error details:', {
          status: error?.status,
          statusText: error?.statusText,
          message: error?.message,
          error: error?.error
        });
        this.snackBar.open('Error loading booking history', 'Close', { duration: 3000 });
      }
    });
  }

  onProfileUpdate(): void {
    if (this.profileForm.valid && this.currentUser) {
      this.saving = true;

      const existingUser = this.currentUser;

      const payload = {
        name: this.profileForm.value.fullName,
        email: this.profileForm.value.email,
        phone: this.profileForm.value.mobile
      };

      this.apiService.updateProfile(payload)
        .pipe(
          timeout(15000),
          finalize(() => {
            this.saving = false;
          })
        )
        .subscribe({
          next: (response) => {
            const updated = this.normalizeUser(response?.user ?? response);
            const mergedUser: UserProfile = {
              ...existingUser,
              _id: existingUser._id,
              fullName: updated.fullName,
              email: updated.email,
              mobile: updated.mobile
            };
            this.currentUser = mergedUser;
            this.apiService.setCurrentUser(mergedUser);
            this.profileForm.patchValue({
              fullName: mergedUser.fullName,
              email: mergedUser.email,
              mobile: mergedUser.mobile
            });
            this.snackBar.open('Profile updated successfully!', 'Close', { duration: 3000 });
            this.isEditingProfile = false;
          },
          error: (error) => {
            console.error('Error updating profile:', error);
            this.snackBar.open('Error updating profile', 'Close', { duration: 3000 });
          }
        });
    }
  }

  cancelEdit(): void {
    if (this.currentUser) {
      this.profileForm.patchValue({
        fullName: this.currentUser.fullName,
        email: this.currentUser.email,
        mobile: this.currentUser.mobile
      });
    }
    this.isEditingProfile = false;
  }

  enableEdit(): void {
    this.isEditingProfile = true;
  }

  logout(): void {
    if (confirm('Are you sure you want to logout?')) {
      this.apiService.removeToken();
      this.router.navigate(['/login']);
      this.snackBar.open('Logged out successfully', 'Close', { duration: 3000 });
    }
  }

  viewBookingDetails(booking: Booking): void {
    // Navigate to booking details page
    this.router.navigate(['/user/booking', booking._id]);
  }

  cancelBooking(bookingId: string): void {
    if (confirm('Are you sure you want to cancel this booking?')) {
      this.apiService.updateBookingStatus(bookingId, 'cancelled').subscribe({
        next: () => {
          this.snackBar.open('Booking cancelled successfully', 'Close', { duration: 3000 });
          this.loadUserBookings();
        },
        error: (error) => {
          this.snackBar.open('Error cancelling booking', 'Close', { duration: 3000 });
        }
      });
    }
  }

  getStatusColor(status: string): string {
    switch (status.toLowerCase()) {
      case 'confirmed': return 'primary';
      case 'pending': return 'accent';
      case 'cancelled': return 'warn';
      case 'completed': return 'primary';
      default: return '';
    }
  }

  getStatusText(status: string): string {
    switch (status.toLowerCase()) {
      case 'confirmed': return 'Confirmed';
      case 'pending': return 'Pending';
      case 'cancelled': return 'Cancelled';
      case 'completed': return 'Completed';
      default: return status;
    }
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  navigateToPackages(): void {
    this.router.navigate(['/packages']);
  }
}

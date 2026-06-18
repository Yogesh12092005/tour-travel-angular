import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { NavigationEnd, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-admin-overview',
  standalone: true,
  imports: [
   CommonModule,
   MatCardModule,
   MatButtonModule,
   MatIconModule,
   MatProgressSpinnerModule,
   MatSnackBarModule
  ],
  templateUrl: './admin-overview.component.html',
  styleUrls: ['./admin-overview.component.scss']
})
export class AdminOverviewComponent implements OnInit, OnDestroy {
  loading = false;
  loadingBookings = false;
  stats = {
    totalUsers: 0,
    totalBookings: 0,
    totalPackages: 0,
    totalContacts: 0
  };
  recentBookings: any[] = [];
  
  // System Notifications
  notifications: any[] = [];
  
  // Revenue Summary
  revenueSummary = {
    totalRevenue: 0,
    monthlyRevenue: 0,
    totalPaidBookings: 0
  };
  
  private destroy$ = new Subject<void>();

  constructor(
    private apiService: ApiService,
    private snackBar: MatSnackBar,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.load();
    this.loadRecentBookings();
    this.loadNotifications();
    this.loadRevenueSummary();

    // Reload data when navigating to this component (handles route reuse)
    this.router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        if (this.router.url.startsWith('/dashboard/overview')) {
          this.load();
          this.loadRecentBookings();
          this.loadNotifications();
          this.loadRevenueSummary();
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  load(): void {
    this.loading = true;
    this.apiService.getDashboardStats().subscribe({
      next: (stats) => {
        this.stats.totalUsers = stats?.totalUsers ?? 0;
        this.stats.totalBookings = stats?.totalBookings ?? 0;
        this.stats.totalPackages = stats?.totalPackages ?? 0;
        this.stats.totalContacts = stats?.totalContacts ?? 0;
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        const msg = err?.error?.message || err?.message || 'Failed to load dashboard stats';
        const status = err?.status ? ` (${err.status})` : '';
        this.snackBar.open(`${msg}${status}`, 'Close', { duration: 5000, panelClass: ['error-snackbar'] });
        console.error('Failed to load admin dashboard stats:', err);
      }
    });
  }

  // Quick Actions navigation methods
  navigateToPackage(): void {
    this.router.navigate(['/dashboard/packages']);
  }

  navigateToUser(): void {
    this.router.navigate(['/dashboard/users']);
  }

  navigateToBookings(): void {
    this.router.navigate(['/dashboard/booking']);
  }

  navigateToGallery(): void {
    this.router.navigate(['/dashboard/gallery']);
  }

  // Recent Bookings methods
  loadRecentBookings(): void {
    this.loadingBookings = true;
    this.apiService.getBookings().subscribe({
      next: (bookings) => {
        // Transform bookings data to match required columns
        this.recentBookings = bookings.slice(0, 10).map(booking => ({
          userName: booking.user?.name || booking.contactInfo?.name || 'N/A',
          userEmail: booking.user?.email || booking.contactInfo?.email || 'N/A',
          bookingDate: booking.createdAt || new Date(),
          packageName: booking.package?.title || 'N/A',
          packageRating: booking.package?.rating || 0,
          paymentStatus: booking.paymentStatus || 'pending'
        }));
        this.loadingBookings = false;
      },
      error: (err) => {
        this.loadingBookings = false;
        const msg = err?.error?.message || err?.message || 'Failed to load recent bookings';
        const status = err?.status ? ` (${err.status})` : '';
        this.snackBar.open(`${msg}${status}`, 'Close', { duration: 5000, panelClass: ['error-snackbar'] });
        console.error('Failed to load recent bookings:', err);
      }
    });
  }

  refreshBookings(): void {
    this.loadRecentBookings();
  }

  // Helper methods for table display
  getStars(rating: number): number[] {
    return Array(Math.floor(rating || 0)).fill(0);
  }

  getEmptyStars(rating: number): number[] {
    return Array(5 - Math.floor(rating || 0)).fill(0);
  }

  getStatusClass(status: string): string {
    switch (status?.toLowerCase()) {
      case 'paid':
        return 'status-paid';
      case 'pending':
        return 'status-pending';
      case 'failed':
        return 'status-failed';
      case 'refunded':
        return 'status-refunded';
      default:
        return 'status-unknown';
    }
  }

  getStatusText(status: string): string {
    switch (status?.toLowerCase()) {
      case 'paid':
        return 'Paid';
      case 'pending':
        return 'Pending';
      case 'failed':
        return 'Failed';
      case 'refunded':
        return 'Refunded';
      default:
        return 'Unknown';
    }
  }

  loadNotifications(): void {
    // Load real notifications from database
    this.notifications = [];
    
    // Load recent bookings for notifications
    this.apiService.getBookings().subscribe({
      next: (bookings: any[]) => {
        // Add booking notifications (recent ones)
        const recentBookings = bookings
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .slice(0, 3); // Get 3 most recent
        
        recentBookings.forEach((booking, index) => {
          const userName = booking.user?.name || booking.contactInfo?.name || 'Unknown User';
          this.notifications.push({
            id: `booking-${index}`,
            message: `New booking received from ${userName}`,
            timestamp: this.getTimeAgo(booking.createdAt),
            type: 'booking',
            icon: 'event_available'
          });
        });
      },
      error: (err: any) => {
        console.error('Error loading bookings for notifications:', err);
      }
    });

    // Load recent payments for notifications
    this.apiService.getPayments().subscribe({
      next: (payments: any[]) => {
        const recentPayments = payments
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .slice(0, 2); // Get 2 most recent
        
        recentPayments.forEach((payment, index) => {
          const status = payment.status?.toLowerCase();
          if (status === 'paid') {
            this.notifications.push({
              id: `payment-paid-${index}`,
              message: `Payment completed for booking #${payment.bookingId}`,
              timestamp: this.getTimeAgo(payment.createdAt),
              type: 'payment',
              icon: 'payments'
            });
          } else if (status === 'pending') {
            this.notifications.push({
              id: `payment-pending-${index}`,
              message: `Payment pending for booking #${payment.bookingId}`,
              timestamp: this.getTimeAgo(payment.createdAt),
              type: 'payment',
              icon: 'pending'
            });
          }
        });
      },
      error: (err: any) => {
        console.error('Error loading payments for notifications:', err);
      }
    });

    // Load recent users for notifications
    this.apiService.getUsers().subscribe({
      next: (users: any[]) => {
        const recentUsers = users
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .slice(0, 1); // Get 1 most recent
        
        recentUsers.forEach((user, index) => {
          this.notifications.push({
            id: `user-${index}`,
            message: `New user registered: ${user.name}`,
            timestamp: this.getTimeAgo(user.createdAt),
            type: 'user',
            icon: 'person_add'
          });
        });
      },
      error: (err: any) => {
        console.error('Error loading users for notifications:', err);
      }
    });

    // Sort notifications by timestamp (most recent first)
    this.notifications.sort((a, b) => {
      // For demo purposes, we'll use a simple reverse sort
      return b.id.localeCompare(a.id);
    });
  }

  getTimeAgo(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInMins = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMins / 60);
    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInMins < 1) {
      return 'Just now';
    } else if (diffInMins < 60) {
      return `${diffInMins} minutes ago`;
    } else if (diffInHours < 24) {
      return `${diffInHours} hours ago`;
    } else if (diffInDays < 7) {
      return `${diffInDays} days ago`;
    } else {
      return date.toLocaleDateString();
    }
  }

  loadRevenueSummary(): void {
    // Calculate revenue from existing bookings data
    this.apiService.getBookings().subscribe({
      next: (bookings: any[]) => {
        const paidBookings = bookings.filter(booking => 
          booking.paymentStatus?.toLowerCase() === 'paid'
        );
        
        const totalRevenue = paidBookings.reduce((sum, booking) => {
          return sum + (booking.totalAmount || 0);
        }, 0);
        
        // Calculate current month revenue
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        const monthlyRevenue = paidBookings
          .filter(booking => {
            if (booking.createdAt) {
              const bookingDate = new Date(booking.createdAt);
              return bookingDate.getMonth() === currentMonth && 
                     bookingDate.getFullYear() === currentYear;
            }
            return false;
          })
          .reduce((sum, booking) => {
            return sum + (booking.totalAmount || 0);
          }, 0);
        
        this.revenueSummary = {
          totalRevenue: totalRevenue,
          monthlyRevenue: monthlyRevenue,
          totalPaidBookings: paidBookings.length
        };
      },
      error: (err: any) => {
        console.error('Error loading revenue data:', err);
        this.snackBar.open('Failed to load revenue data', 'Close', { 
          duration: 3000, 
          panelClass: ['error-snackbar'] 
        });
      }
    });
  }
}

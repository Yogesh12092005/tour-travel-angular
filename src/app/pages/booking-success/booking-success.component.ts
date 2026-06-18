import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  selector: 'app-booking-success',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    RouterModule,
    MatSnackBarModule
  ],
  templateUrl: './booking-success.component.html',
  styleUrls: ['./booking-success.component.scss']
})
export class BookingSuccessComponent implements OnInit {
  // Booking data properties
  bookingId: string = '';
  packageName: string = '';
  travelDate: string = '';
  travelers: number = 1;
  totalAmount: string = '';

  constructor(private snackBar: MatSnackBar, private route: ActivatedRoute) {}

  ngOnInit(): void {
    // Load booking details from session storage or route params first
    this.loadBookingDetails();
    
    // Clear booking data after loading
    sessionStorage.removeItem('bookingData');
  }

  private loadBookingDetails(): void {
    // Try to get booking data from session storage
    const storedData = sessionStorage.getItem('bookingData');
    console.log('Booking data from session storage:', storedData);
    
    if (storedData) {
      try {
        const bookingData = JSON.parse(storedData);
        console.log('Parsed booking data:', bookingData);
        
        this.bookingId = this.generateBookingId();
        this.packageName = bookingData.packageName || 'Tour Package';
        this.travelDate = bookingData.travelDate || new Date().toLocaleDateString();
        this.travelers = bookingData.travelers || 1;
        this.totalAmount = this.formatPrice(bookingData.totalPrice || 0);
        
        console.log('Set total amount:', this.totalAmount);
      } catch (error) {
        console.error('Error parsing booking data:', error);
        this.loadFromRouteParams();
      }
    } else {
      console.log('No booking data found, trying route params');
      this.loadFromRouteParams();
    }
  }

  private loadFromRouteParams(): void {
    // Try to get booking data from route query params
    this.route.queryParams.subscribe(params => {
      console.log('Route params:', params);
      
      if (params['bookingData']) {
        try {
          const bookingData = JSON.parse(decodeURIComponent(params['bookingData']));
          console.log('Parsed route booking data:', bookingData);
          
          this.bookingId = this.generateBookingId();
          this.packageName = bookingData.packageName || 'Tour Package';
          this.travelDate = bookingData.travelDate || new Date().toLocaleDateString();
          this.travelers = bookingData.travelers || 1;
          this.totalAmount = this.formatPrice(bookingData.totalPrice || 0);
          
          console.log('Set total amount from route:', this.totalAmount);
        } catch (error) {
          console.error('Error parsing route params:', error);
          this.setDefaultValues();
        }
      } else {
        console.log('No route booking data found, using defaults');
        this.setDefaultValues();
      }
    });
  }

  private setDefaultValues(): void {
    this.bookingId = this.generateBookingId();
    this.packageName = 'Tour Package';
    this.travelDate = new Date().toLocaleDateString();
    this.travelers = 1;
    this.totalAmount = this.formatPrice(0);
  }

  private generateBookingId(): string {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `${timestamp}${random}`;
  }

  private formatPrice(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(amount);
  }

  // Action methods

  shareBooking(): void {
    if (navigator.share) {
      navigator.share({
        title: 'YSR Tour & Travels - Booking Details',
        text: `I've successfully booked ${this.packageName} for ${this.travelDate}!`,
        url: window.location.href
      }).catch(() => {
        this.copyToClipboard();
      });
    } else {
      this.copyToClipboard();
    }
  }

  private copyToClipboard(): void {
    const bookingText = `YSR Tour & Travels - Booking Details\nBooking ID: ${this.bookingId}\nPackage: ${this.packageName}\nDate: ${this.travelDate}\nTravelers: ${this.travelers}\nAmount: ${this.totalAmount}`;
    
    navigator.clipboard.writeText(bookingText).then(() => {
      this.snackBar.open('Booking details copied to clipboard!', 'Close', {
        duration: 3000,
        panelClass: 'success-snackbar'
      });
    }).catch(() => {
      this.snackBar.open('Failed to copy booking details', 'Close', {
        duration: 3000,
        panelClass: 'error-snackbar'
      });
    });
  }

  contactSupport(event: Event): void {
    event.preventDefault();
    this.snackBar.open('Opening support chat...', 'Close', {
      duration: 2000,
      panelClass: 'info-snackbar'
    });
    
    // Simulate opening support
    setTimeout(() => {
      this.snackBar.open('Support team will contact you shortly!', 'Close', {
        duration: 3000,
        panelClass: 'success-snackbar'
      });
    }, 1000);
  }
}

import { Component, OnInit, ViewChild, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { FormsModule, FormGroupDirective, ReactiveFormsModule } from '@angular/forms';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../services/api';
import { Package } from '../../models/package';

@Component({
  selector: 'app-booking',
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    FormsModule,
    ReactiveFormsModule
  ],
  templateUrl: './booking-enhanced.html',
  styleUrls: ['./booking-enhanced.scss']
})
export class BookingComponent implements OnInit {
  @ViewChild(FormGroupDirective) private formGroupDirective?: FormGroupDirective;

  bookingForm: FormGroup;
  packages: Package[] = [];
  selectedPackage: Package | null = null;
  loading = false;
  submitting = false;
  redirecting = false;
  currentUser: any = null;

  // GST Configuration
  readonly GST_PERCENTAGE = 18; // 18% GST for travel services
  
  constructor(
    private formBuilder: FormBuilder,
    private apiService: ApiService,
    private snackBar: MatSnackBar,
    private route: ActivatedRoute,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.bookingForm = this.formBuilder.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      subject: ['', Validators.required],
      message: ['', Validators.required],
      packageId: [''],
      travelDate: ['', Validators.required],
      travelers: [1, [Validators.required, Validators.min(1)]],
      travelMethod: ['', Validators.required],
      specialRequests: ['']
    });

    // Subscribe to travelers count changes for dynamic pricing
    this.bookingForm.get('travelers')?.valueChanges.subscribe(() => {
      this.updatePricing();
    });
  }

  // Helper methods for enhanced UI
  getCategoryIcon(category: string): string {
    const iconMap: { [key: string]: string } = {
      'adventure': 'hiking',
      'cultural': 'temple_buddhist',
      'beach': 'beach_access',
      'mountain': 'landscape',
      'city': 'location_city',
      'wildlife': 'pets',
      'heritage': 'account_balance',
      'romantic': 'favorite',
      'family': 'family_restroom'
    };
    return iconMap[category?.toLowerCase()] || 'travel_explore';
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

  ngOnInit(): void {
    this.loadPackages();
    this.preFillUserData();
  }

  loadPackages(): void {
    this.apiService.getPackages().subscribe({
      next: (data) => {
        this.packages = data;
        this.checkForPreselectedPackage();
      },
      error: (err) => {
        console.error('Error loading packages:', err);
      }
    });
  }

  checkForPreselectedPackage(): void {
    // Only access URL params in browser, not during SSR
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    
    this.route.queryParamMap.subscribe(params => {
      const packageId = params.get('packageId');
      if (packageId && this.packages.length > 0) {
        this.selectedPackage = this.packages.find(pkg => pkg._id === packageId) || null;
        if (this.selectedPackage) {
          this.bookingForm.patchValue({
            subject: `Booking Inquiry - ${this.selectedPackage.title}`,
            packageId: packageId
          });
        }
      }
    });
  }

  preFillUserData(): void {
    // Get current logged-in user data
    this.currentUser = this.apiService.getCurrentUserData();
    
    if (this.currentUser) {
      // Try multiple possible name fields
      const userName = this.currentUser.name || 
                       this.currentUser.fullName || 
                       this.currentUser.firstName || 
                       this.currentUser.username || 
                       `${this.currentUser.firstName || ''} ${this.currentUser.lastName || ''}`.trim() ||
                       'User';
      
      // Pre-fill form with user data
      this.bookingForm.patchValue({
        name: userName,
        email: this.currentUser.email || '',
        phone: this.currentUser.phone || this.currentUser.mobile || ''
      });
      
      console.log('Booking form pre-filled with user data:', {
        name: userName,
        email: this.currentUser.email,
        phone: this.currentUser.phone || this.currentUser.mobile,
        allUserData: this.currentUser // Debug: show all user data
      });
      
      // Show a subtle message that form was pre-filled
      this.snackBar.open('Form pre-filled with your profile information', 'Dismiss', {
        duration: 3000,
        panelClass: ['info-snackbar'],
        horizontalPosition: 'center',
        verticalPosition: 'top'
      });
    } else {
      console.log('No logged-in user found, form will remain empty');
    }
  }

  // Helper method to check if user is logged in
  isUserLoggedIn(): boolean {
    return !!this.currentUser;
  }

  // Helper method to get display name from user data
  getDisplayName(): string {
    if (!this.currentUser) return '';
    
    return this.currentUser.name || 
           this.currentUser.fullName || 
           this.currentUser.firstName || 
           this.currentUser.username || 
           `${this.currentUser.firstName || ''} ${this.currentUser.lastName || ''}`.trim() ||
           'User';
  }

  onSubmit(): void {
    if (this.bookingForm.invalid) {
      this.markFormGroupAsTouched(this.bookingForm);
      return;
    }

    this.submitting = true;
    const formData = this.bookingForm.value;

    let message = formData.message;
    if (this.selectedPackage) {
      message = `Package: ${this.selectedPackage.title}\n\n${message}`;
    }

    const bookingData: any = {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      subject: formData.subject,
      message: message,
      packageId: formData.packageId,
      travelDate: formData.travelDate,
      travelers: formData.travelers,
      travelMethod: formData.travelMethod,
      specialRequests: formData.specialRequests,
      packageName: this.selectedPackage?.title || '',
      packagePrice: this.selectedPackage?.price || 0,
      basePrice: this.basePrice,
      gstAmount: this.gstAmount,
      totalPrice: this.totalPrice
    };

    // Store booking data for payment page
    sessionStorage.setItem('bookingData', JSON.stringify(bookingData));

    this.apiService.createPublicBooking(bookingData).subscribe({
      next: (response: any) => {
        console.log('Booking submission response:', response);
        this.submitting = false;
        this.redirecting = true;
        
        // Add the actual booking ID to the booking data
        if (response && response.data && response.data._id) {
          bookingData.bookingId = response.data._id;
          console.log('Actual booking ID:', response.data._id);
        }
        
        // Store booking data for payment page (now includes real booking ID)
        sessionStorage.setItem('bookingData', JSON.stringify(bookingData));
        
        // Show redirecting message
        this.snackBar.open('Redirecting to payment...', 'Close', {
          duration: 2000,
          panelClass: 'info-snackbar'
        });

        // Redirect to payment page after 2 seconds
        setTimeout(() => {
          this.router.navigate(['/payment'], {
            queryParams: {
              bookingData: encodeURIComponent(JSON.stringify(bookingData))
            }
          });
        }, 2000);

        // Refresh local user cache so dashboard stats can reflect new booking.
        if (this.apiService.getUserToken() || this.apiService.getToken()) {
          this.apiService.getCurrentUser().subscribe({
            next: (userData) => {
              const rawUser = userData?.user ?? userData;
              this.apiService.setCurrentUser(rawUser);
            },
            error: () => {
              // Ignore; booking succeeded and stats will refresh on next profile load.
            }
          });
        }

        this.resetForm();
      },
      error: (err: any) => {
        console.error('Error creating booking:', err);
        this.submitting = false;

        let errorMessage = 'Failed to send message. Please try again.';
        if (err.status === 0) {
          errorMessage = 'Network error. Please check your internet connection.';
        } else if (err.status === 400) {
          errorMessage = err.error?.message || 'Invalid data provided. Please check your form.';
        } else if (err.status === 401) {
          errorMessage = 'Authorization required. Please login and try again.';
        } else if (err.status === 500) {
          errorMessage = 'Server error. Please try again later.';
        }

        this.snackBar.open(errorMessage, 'Close', {
          duration: 5000,
          panelClass: 'error-snackbar'
        });
      }
    });
  }

  resetForm(): void {
    const defaults = {
      travelers: 1,
      packageId: '',
      travelMethod: ''
    };

    // Reset the reactive form values
    this.bookingForm.reset(defaults);
    this.bookingForm.markAsPristine();
    this.bookingForm.markAsUntouched();
    this.bookingForm.updateValueAndValidity();

    // Reset Angular's submitted state so Material fields don't stay red after success
    this.formGroupDirective?.resetForm(defaults);

    this.selectedPackage = null;
  }

  markFormGroupAsTouched(formGroup: any): void {
    Object.keys(formGroup.controls).forEach(key => {
      formGroup.controls[key].markAsTouched();
    });
  }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(price);
  }

  formatInrAmount(price: number): string {
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  }

  // GST Pricing Methods
  get basePrice(): number {
    if (!this.selectedPackage) return 0;
    const travelers = this.bookingForm.get('travelers')?.value || 1;
    return this.selectedPackage.price * travelers;
  }

  get gstAmount(): number {
    return Math.round(this.basePrice * (this.GST_PERCENTAGE / 100));
  }

  get totalPrice(): number {
    return this.basePrice + this.gstAmount;
  }

  updatePricing(): void {
    // This method is called when travelers count changes
    // The getter properties will automatically update the UI
  }

  get gstPercentage(): number {
    return this.GST_PERCENTAGE;
  }
}

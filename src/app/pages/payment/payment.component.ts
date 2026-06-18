import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatRadioModule } from '@angular/material/radio';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ApiService } from '../../services/api';

interface BookingData {
  packageId: string;
  packageName: string;
  packagePrice: number;
  travelDate: string;
  travelers: number;
  travelMethod: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  specialRequests: string;
  basePrice: number;
  gstAmount: number;
  totalPrice: number;
  bookingId?: string;  // Optional - may not be present in all cases
  userId?: string;     // Optional - may not be present in all cases
}

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatSelectModule,
    MatRadioModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    FormsModule,
    ReactiveFormsModule
  ],
  templateUrl: './payment.component.html',
  styleUrls: ['./payment.component.scss']
})
export class PaymentComponent implements OnInit, OnDestroy {
  paymentForm: FormGroup;
  bookingData: BookingData | null = null;
  processingPayment = false;
  paymentSuccess = false;
  paymentError = false;
  
  readonly GST_PERCENTAGE = 18;
  private destroy$ = new Subject<void>();

  constructor(
    private formBuilder: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: MatSnackBar,
    private apiService: ApiService
  ) {
    this.paymentForm = this.formBuilder.group({
      paymentMethod: ['upi', Validators.required],
      upiId: ['', [Validators.required, Validators.pattern('^[a-zA-Z0-9.-]{3,50}@[a-zA-Z0-9.-]{2,64}$'), Validators.minLength(6)]],
      cardNumber: ['', [Validators.required, Validators.pattern('^[0-9]{16}$')]],
      cardHolder: ['', [Validators.required, Validators.minLength(3)]],
      expiryDate: ['', [Validators.required, Validators.pattern('^(0[1-9]|1[0-2])\/[0-9]{2}$')]],
      cvv: ['', [Validators.required, Validators.pattern('^[0-9]{3,4}$')]],
      bankName: ['', Validators.required],
      accountNumber: ['', [Validators.required, Validators.pattern('^[0-9]{9,18}$')]],
      ifscCode: ['', [Validators.required, Validators.pattern('^[A-Z]{4}0[A-Z0-9]{6}$')]]
    });

    // Listen for payment method changes
    this.paymentForm.get('paymentMethod')?.valueChanges.subscribe(() => {
      this.updatePaymentMethodValidation();
    });
  }

  ngOnInit(): void {
    this.loadBookingData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadBookingData(): void {
    // Get booking data from route query params or local storage
    this.route.queryParams.subscribe(params => {
      const bookingDataStr = params['bookingData'] || sessionStorage.getItem('bookingData');
      
      if (bookingDataStr) {
        try {
          this.bookingData = JSON.parse(decodeURIComponent(bookingDataStr));
          this.calculatePricing();
        } catch (error) {
          console.error('Error parsing booking data:', error);
          this.redirectToBooking();
        }
      } else {
        this.redirectToBooking();
      }
    });
  }

  calculatePricing(): void {
    if (!this.bookingData) return;

    const basePrice = this.bookingData.packagePrice * this.bookingData.travelers;
    const gstAmount = Math.round(basePrice * (this.GST_PERCENTAGE / 100));
    const totalPrice = basePrice + gstAmount;

    this.bookingData.basePrice = basePrice;
    this.bookingData.gstAmount = gstAmount;
    this.bookingData.totalPrice = totalPrice;
  }

  updatePaymentMethodValidation(): void {
    const paymentMethod = this.paymentForm.get('paymentMethod')?.value;
    
    // Reset all validation and values for non-paymentMethod fields
    Object.keys(this.paymentForm.controls).forEach(key => {
      if (key !== 'paymentMethod') {
        this.paymentForm.get(key)?.clearValidators();
        this.paymentForm.get(key)?.reset();
        this.paymentForm.get(key)?.setErrors(null);
        this.paymentForm.get(key)?.updateValueAndValidity();
      }
    });

    // Add validation based on payment method
    switch (paymentMethod) {
      case 'upi':
        this.paymentForm.get('upiId')?.setValidators([
          Validators.required,
          Validators.pattern('^[a-zA-Z0-9.-]{3,50}@[a-zA-Z0-9.-]{2,64}$'),
          Validators.minLength(6)
        ]);
        break;
      case 'debit':
      case 'credit':
        this.paymentForm.get('cardNumber')?.setValidators([
          Validators.required,
          Validators.pattern('^[0-9]{16}$')
        ]);
        this.paymentForm.get('cardHolder')?.setValidators([
          Validators.required,
          Validators.minLength(3)
        ]);
        this.paymentForm.get('expiryDate')?.setValidators([
          Validators.required,
          Validators.pattern('^(0[1-9]|1[0-2])\/[0-9]{2}$')
        ]);
        this.paymentForm.get('cvv')?.setValidators([
          Validators.required,
          Validators.pattern('^[0-9]{3,4}$')
        ]);
        break;
      case 'netbanking':
        this.paymentForm.get('bankName')?.setValidators(Validators.required);
        this.paymentForm.get('accountNumber')?.setValidators([
          Validators.required,
          Validators.pattern('^[0-9]{9,18}$')
        ]);
        this.paymentForm.get('ifscCode')?.setValidators([
          Validators.required,
          Validators.pattern('^[A-Z]{4}0[A-Z0-9]{6}$')
        ]);
        break;
    }
    
    // Update validity for all fields
    Object.keys(this.paymentForm.controls).forEach(key => {
      this.paymentForm.get(key)?.updateValueAndValidity();
    });
  }

  // Helper methods for validation
  isFieldInvalid(fieldName: string): boolean {
    const field = this.paymentForm.get(fieldName);
    return field ? field.invalid && (field.dirty || field.touched) : false;
  }

  getFieldError(fieldName: string): string {
    const field = this.paymentForm.get(fieldName);
    if (field && field.errors && (field.dirty || field.touched)) {
      if (field.errors['required']) {
        return 'This field is required';
      }
      if (field.errors['pattern']) {
        switch (fieldName) {
          case 'upiId':
            return 'Please enter a valid UPI ID (e.g., example@upi)';
          case 'cardNumber':
            return 'Please enter a valid 16-digit card number';
          case 'expiryDate':
            return 'Please enter a valid expiry date (MM/YY)';
          case 'cvv':
            return 'Please enter a valid CVV (3-4 digits)';
          case 'accountNumber':
            return 'Please enter a valid account number (9-18 digits)';
          case 'ifscCode':
            return 'Please enter a valid IFSC code (e.g., HDFC0001234)';
          default:
            return 'Invalid format';
        }
      }
      if (field.errors['minlength']) {
        return `Minimum ${field.errors['minlength'].requiredLength} characters required`;
      }
    }
    return '';
  }

  isCurrentPaymentMethodValid(): boolean {
    const paymentMethod = this.paymentForm.get('paymentMethod')?.value;
    
    switch (paymentMethod) {
      case 'upi':
        const upiField = this.paymentForm.get('upiId');
        return upiField ? (upiField.valid && (upiField.dirty || upiField.touched)) : false;
      case 'debit':
      case 'credit':
        const cardNumber = this.paymentForm.get('cardNumber');
        const cardHolder = this.paymentForm.get('cardHolder');
        const expiryDate = this.paymentForm.get('expiryDate');
        const cvv = this.paymentForm.get('cvv');
        return (cardNumber?.valid && (cardNumber?.dirty || cardNumber?.touched)) &&
               (cardHolder?.valid && (cardHolder?.dirty || cardHolder?.touched)) &&
               (expiryDate?.valid && (expiryDate?.dirty || expiryDate?.touched)) &&
               (cvv?.valid && (cvv?.dirty || cvv?.touched)) || false;
      case 'netbanking':
        const bankName = this.paymentForm.get('bankName');
        const accountNumber = this.paymentForm.get('accountNumber');
        const ifscCode = this.paymentForm.get('ifscCode');
        return (bankName?.valid && (bankName?.dirty || bankName?.touched)) &&
               (accountNumber?.valid && (accountNumber?.dirty || accountNumber?.touched)) &&
               (ifscCode?.valid && (ifscCode?.dirty || ifscCode?.touched)) || false;
      default:
        return false;
    }
  }

  markFormGroupAsTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
      control?.updateValueAndValidity();
    });
  }

  getPaymentMethodIcon(method: string): string {
    const iconMap: { [key: string]: string } = {
      'upi': 'account_balance',
      'debit': 'credit_card',
      'credit': 'credit_card',
      'netbanking': 'account_balance'
    };
    return iconMap[method] || 'payment';
  }

  getPaymentMethodName(method: string): string {
    const nameMap: { [key: string]: string } = {
      'upi': 'UPI',
      'debit': 'Debit Card',
      'credit': 'Credit Card',
      'netbanking': 'Net Banking'
    };
    return nameMap[method] || method;
  }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(price);
  }

  processPayment(): void {
    if (this.paymentForm.invalid) {
      this.markFormGroupAsTouched(this.paymentForm);
      return;
    }

    if (!this.bookingData) {
      this.snackBar.open('Booking data not found. Please try again.', 'Close', {
        duration: 5000,
        panelClass: 'error-snackbar'
      });
      return;
    }

    this.processingPayment = true;
    this.paymentSuccess = false;
    this.paymentError = false;

    // Prepare payment data
    const paymentMethod = this.paymentForm.get('paymentMethod')?.value;
    const paymentModeMap: { [key: string]: string } = {
      'upi': 'UPI',
      'debit': 'Debit Card',
      'credit': 'Credit Card',
      'netbanking': 'Net Banking'
    };

    const paymentData = {
      bookingId: this.bookingData.bookingId || this.generateDummyObjectId(), // Use actual booking ID if available
      userId: this.bookingData.userId || this.generateDummyObjectId(),    // Use actual user ID if available
      packageId: this.bookingData.packageId || this.generateDummyObjectId(),
      paymentMode: paymentModeMap[paymentMethod],
      baseAmount: this.bookingData.basePrice || this.bookingData.packagePrice * this.bookingData.travelers,
      gstAmount: this.bookingData.gstAmount || Math.round(this.bookingData.packagePrice * this.bookingData.travelers * 0.18),
      totalAmount: this.bookingData.totalPrice || this.bookingData.packagePrice * this.bookingData.travelers * 1.18,
      paymentStatus: 'Success'
    };

    console.log('Sending payment data with booking ID:', paymentData.bookingId);

    // Call the payment API
    this.apiService.createPayment(paymentData)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          console.log('Payment saved successfully:', response);
          this.processingPayment = false;
          this.paymentSuccess = true;
          
          // Simulate payment gateway webhook call to update booking status
          if (response.data && response.data.transactionId) {
            this.simulatePaymentWebhook(response.data.transactionId, 'success', paymentData.bookingId);
          }
          
          // Store payment data for success page
          sessionStorage.setItem('paymentData', JSON.stringify({
            ...response.data,
            bookingData: this.bookingData
          }));
          
          this.snackBar.open('Payment successful! Booking confirmed.', 'Close', {
            duration: 5000,
            panelClass: 'success-snackbar'
          });
          
          // Store booking data for success page
          sessionStorage.setItem('bookingData', JSON.stringify(this.bookingData));
          
          // Redirect to success page after 3 seconds
          setTimeout(() => {
            this.router.navigate(['/booking-success']);
          }, 3000);
        },
        error: (error) => {
          console.error('Payment save error:', error);
          this.processingPayment = false;
          this.paymentError = true;
          
          const errorMessage = error.error?.message || 'Payment processing failed. Please try again.';
          this.snackBar.open(errorMessage, 'Close', {
            duration: 5000,
            panelClass: 'error-snackbar'
          });
        }
      });
  }

  // Simulate payment gateway webhook call
  private simulatePaymentWebhook(transactionId: string, status: string, bookingId: string): void {
    const webhookData = {
      transaction_id: transactionId,
      status: status,
      booking_id: bookingId
    };

    console.log('Simulating payment webhook:', webhookData);

    this.apiService.createPaymentWebhook(webhookData)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          console.log('Payment webhook processed:', response);
        },
        error: (error) => {
          console.error('Payment webhook error:', error);
        }
      });
  }

  // Helper method to generate dummy ObjectId for academic project
  private generateDummyObjectId(): string {
    const timestamp = Math.floor(Date.now() / 1000).toString(16).padStart(8, '0');
    const randomBytes = () => Math.floor(Math.random() * 16).toString(16);
    let randomHex = '';
    for (let i = 0; i < 16; i++) {
      randomHex += randomBytes();
    }
    return timestamp + randomHex;
  }

  retryPayment(): void {
    this.paymentError = false;
    this.paymentForm.patchValue({
      paymentMethod: 'upi'
    });
  }

  redirectToBooking(): void {
    this.router.navigate(['/booking']);
  }

  get currentPaymentMethod(): string {
    return this.paymentForm.get('paymentMethod')?.value || 'upi';
  }

  get gstPercentage(): number {
    return this.GST_PERCENTAGE;
  }
}

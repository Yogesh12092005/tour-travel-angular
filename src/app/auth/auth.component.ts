import { Component, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FormBuilder, FormGroup, Validators, FormGroupDirective } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTabsModule } from '@angular/material/tabs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../services/api';
import { finalize, timeout } from 'rxjs/operators';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatCardModule,
    MatTabsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatDialogModule
  ],
  templateUrl: './auth.html',
  styleUrl: './auth.scss'
})
export class AuthComponent {
  selectedTab = 0;
  loading = false;
  otpSent = false;
  otpVerified = false;
  authMessage: string | null = null;

  loginSubmitted = false;
  registerSubmitted = false;
  otpSubmitted = false;

  // Login Form
  loginForm: FormGroup;
  
  // Registration Form
  registerForm: FormGroup;
  
  // OTP Form
  otpForm: FormGroup;

  @ViewChild('loginFormDir') loginFormDir?: FormGroupDirective;
  @ViewChild('registerFormDir') registerFormDir?: FormGroupDirective;
  @ViewChild('otpFormDir') otpFormDir?: FormGroupDirective;

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {
    this.loginForm = this.fb.group({
      mobile: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });

    this.registerForm = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      mobile: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });

    this.otpForm = this.fb.group({
      otp: ['', [Validators.required, Validators.pattern('^[0-9]{6}$')]]
    });

    // Read message from query parameters
    this.route.queryParamMap.subscribe(params => {
      this.authMessage = params.get('message');
    });
  }

  passwordMatchValidator(form: FormGroup) {
    const password = form.get('password')?.value;
    const confirmPassword = form.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { passwordMismatch: true };
  }

  onTabChange(index: number): void {
    this.selectedTab = index;
    this.resetForms();
  }

  onLogin(formDir?: FormGroupDirective): void {
    this.loginSubmitted = true;

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    if (this.loginForm.valid) {
      this.loading = true;
      
      this.apiService.userLogin({
        mobile: this.loginForm.value.mobile,
        password: this.loginForm.value.password
      })
        .pipe(
          timeout(15000),
          finalize(() => {
            this.loading = false;
          })
        )
        .subscribe({
        next: (response) => {
          if (!response?.token) {
            this.snackBar.open('Login failed. Please check your credentials.', 'Close', { duration: 3000 });
            return;
          }
          this.apiService.removeToken();
          this.apiService.setUserToken(response.token);
          this.apiService.setCurrentUser(response.user);
          this.snackBar.open('Login successful!', 'Close', { duration: 3000 });
          formDir?.resetForm();
          this.loginSubmitted = false;
          this.router.navigate(['/user/profile']);
        },
        error: (error) => {
          const isTimeout = error?.name === 'TimeoutError';
          const message = isTimeout
            ? 'Server is not responding. Please try again.'
            : 'Login failed. Please check your credentials.';
          this.snackBar.open(message, 'Close', { duration: 3000 });
        }
      });
    }
  }

  onRegister(formDir?: FormGroupDirective): void {
    this.registerSubmitted = true;

    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    if (this.registerForm.valid) {
      this.loading = true;
      console.log('Registration started...');
      
      const registrationData = {
        name: this.registerForm.value.fullName,
        email: this.registerForm.value.email,
        phone: this.registerForm.value.mobile,
        password: this.registerForm.value.password
      };
      
      console.log('Registration data:', registrationData);
      
      this.apiService
        .register(registrationData)
        .pipe(
          timeout(15000),
          finalize(() => {
            this.loading = false;
          })
        )
        .subscribe({
        next: (response) => {
          console.log('Registration successful:', response);
          this.apiService.removeToken();
          this.snackBar.open('Registration successful! Please login.', 'Close', { duration: 3000 });
          formDir?.resetForm();
          this.registerSubmitted = false;
          this.router.navigate(['/login']);
        },
        error: (error) => {
          console.error('Registration error:', error);
          const isTimeout = error?.name === 'TimeoutError';
          const message = isTimeout
            ? 'Server is not responding. Please try again.'
            : 'Registration failed. Please try again.';
          this.snackBar.open(message, 'Close', { duration: 3000 });
        }
      });
    }
  }

  onVerifyOTP(formDir?: FormGroupDirective): void {
    this.otpSubmitted = true;

    if (this.otpForm.invalid) {
      this.otpForm.markAllAsTouched();
      return;
    }

    if (this.otpForm.valid) {
      this.loading = true;
      
      // Mock OTP verification for testing
      setTimeout(() => {
        if (this.otpForm.value.otp === '123456') {
          // Create mock user data
          const mockUser = {
            _id: 'user_' + Date.now(),
            fullName: this.registerForm.value.fullName,
            email: this.registerForm.value.email,
            mobile: this.registerForm.value.mobile,
            createdAt: new Date().toISOString(),
            lastLogin: new Date().toISOString(),
            totalBookings: 0
          };
          
          const mockToken = 'mock_token_' + Date.now();
          
          this.loading = false;
          this.otpVerified = true;
          this.snackBar.open('Account created successfully!', 'Close', { duration: 3000 });
          formDir?.resetForm();
          this.otpSubmitted = false;
          
          setTimeout(() => {
            this.apiService.removeToken();
            this.router.navigate(['/login']);
          }, 1500);
        } else {
          this.loading = false;
          this.snackBar.open('Invalid OTP. Use 123456 for testing.', 'Close', { duration: 5000 });
        }
      }, 1000);
      
      // Original API call (commented out for testing)
      /*
      const verificationData = {
        mobile: this.registerForm.value.mobile,
        otp: this.otpForm.value.otp,
        fullName: this.registerForm.value.fullName,
        email: this.registerForm.value.email,
        password: this.registerForm.value.password
      };

      this.apiService.verifyOTPAndCreateAccount(verificationData).subscribe({
        next: (response) => {
          this.loading = false;
          this.otpVerified = true;
          this.snackBar.open('Account created successfully!', 'Close', { duration: 3000 });
          
          setTimeout(() => {
            this.apiService.setUserToken(response.token);
            this.apiService.setCurrentUser(response.user);
            this.router.navigate(['/user/profile']);
          }, 1500);
        },
        error: (error) => {
          this.loading = false;
          this.snackBar.open('Invalid OTP. Please try again.', 'Close', { duration: 3000 });
        }
      });
      */
    }
  }

  resendOTP(): void {
    // Mock resend OTP for testing
    this.snackBar.open('OTP resent successfully (Use: 123456)', 'Close', { duration: 5000 });
    
    // Original API call (commented out for testing)
    /*
    this.apiService.sendOTP(this.registerForm.value.mobile).subscribe({
      next: () => {
        this.snackBar.open('OTP resent successfully', 'Close', { duration: 3000 });
      },
      error: (error) => {
        this.snackBar.open('Failed to resend OTP. Please try again.', 'Close', { duration: 3000 });
      }
    });
    */
  }

  resetForms(): void {
    this.loginFormDir?.resetForm();
    this.registerFormDir?.resetForm();
    this.otpFormDir?.resetForm();

    if (!this.loginFormDir) {
      this.loginForm.reset();
    }
    if (!this.registerFormDir) {
      this.registerForm.reset();
    }
    if (!this.otpFormDir) {
      this.otpForm.reset();
    }
    this.otpSent = false;
    this.otpVerified = false;
    this.loading = false;

    this.loginSubmitted = false;
    this.registerSubmitted = false;
    this.otpSubmitted = false;
  }

  goBack(): void {
    this.otpSent = false;
    this.otpVerified = false;
    this.otpSubmitted = false;
    this.otpFormDir?.resetForm();
    if (!this.otpFormDir) {
      this.otpForm.reset();
    }
  }
}

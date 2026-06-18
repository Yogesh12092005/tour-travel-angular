import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTabsModule } from '@angular/material/tabs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FormBuilder, FormGroup, Validators, FormGroupDirective } from '@angular/forms';
import { ApiService } from '../../services/api';
import { finalize, timeout } from 'rxjs/operators';

@Component({
  selector: 'app-login',
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatProgressSpinnerModule,
    MatTabsModule,
    FormsModule,
    ReactiveFormsModule
  ],
  templateUrl: './login.html',
  styleUrls: ['./login.scss']
})
export class LoginComponent {
  loginForm: FormGroup;
  registerForm: FormGroup;
  selectedTabIndex = 0;
  loading = false;
  submitting = false;
  authMessage: string | null = null;
  
  constructor(
    private formBuilder: FormBuilder,
    private apiService: ApiService,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.loginForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
    this.registerForm = this.formBuilder.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
      role: ['user']
    });

    // Read message from query parameters (one-time only)
    this.route.queryParamMap.subscribe(params => {
      const message = params.get('message');
      if (message && isPlatformBrowser(this.platformId)) {
        // Store message in sessionStorage (clears on tab close/refresh)
        sessionStorage.setItem('authMessage', message);
        // Clear the query parameter from URL
        this.router.navigate([], {
          relativeTo: this.route,
          queryParams: { message: null },
          queryParamsHandling: 'merge'
        });
      }
    });

    // Read message from sessionStorage (persists only for current session)
    if (isPlatformBrowser(this.platformId)) {
      const storedMessage = sessionStorage.getItem('authMessage');
      if (storedMessage) {
        this.authMessage = storedMessage;
        // Clear from storage so it won't show on refresh
        sessionStorage.removeItem('authMessage');
      }
    }
  }

  switchMode(mode: 'login' | 'register'): void {
    this.selectedTabIndex = mode === 'login' ? 0 : 1;
  }

  onTabChange(index: number): void {
    this.selectedTabIndex = index;
  }

  onLoginSubmit(formDir?: FormGroupDirective): void {
    if (this.loginForm.invalid) {
      this.markFormGroupAsTouched(this.loginForm);
      return;
    }

    this.submitting = true;
    const loginData = this.loginForm.value;
    
    this.apiService
      .login(loginData)
      .pipe(
        timeout(15000),
        finalize(() => {
          this.submitting = false;
        })
      )
      .subscribe({
      next: (response) => {
        if (!response?.token) {
          this.snackBar.open('Login failed. Please check your credentials.', 'Close', {
            duration: 3000,
            panelClass: 'error-snackbar'
          });
          return;
        }

        this.apiService.removeToken();
        this.apiService.setUserToken(response.token);
        if (response?.user) {
          this.apiService.setCurrentUser(response.user);
        }
        this.snackBar.open('Login successful! Welcome back.', 'Close', {
          duration: 3000,
          panelClass: 'success-snackbar'
        });
        formDir?.resetForm();

        this.router.navigate(['/']);
      },
      error: (err) => {
        const isTimeout = err?.name === 'TimeoutError';
        const message = err?.status === 403
          ? 'Admin login is not allowed here. Please use the Admin Panel login.'
          : isTimeout
            ? 'Server is not responding. Please try again.'
            : 'Login failed. Please check your credentials.';
        this.snackBar.open(message, 'Close', {
          duration: 3000,
          panelClass: 'error-snackbar'
        });
        console.error('Login error:', err);
      }
    });
  }

  onRegisterSubmit(formDir?: FormGroupDirective): void {
    if (this.registerForm.invalid) {
      this.markFormGroupAsTouched(this.registerForm);
      return;
    }

    // Check if passwords match
    const password = this.registerForm.get('password')?.value;
    const confirmPasswordValue = this.registerForm.get('confirmPassword')?.value;
    if (password !== confirmPasswordValue) {
      this.registerForm.get('confirmPassword')?.setErrors({ mismatch: true });
      this.snackBar.open('Passwords do not match.', 'Close', {
        duration: 3000,
        panelClass: 'error-snackbar'
      });
      return;
    } else {
      this.registerForm.get('confirmPassword')?.setErrors(null);
    }

    this.submitting = true;
    const { confirmPassword: _confirmPassword, ...registerData } = this.registerForm.value;
    
    this.apiService
      .register(registerData)
      .pipe(
        timeout(15000),
        finalize(() => {
          this.submitting = false;
        })
      )
      .subscribe({
      next: (response) => {
        this.apiService.removeToken();
        this.snackBar.open('Registration successful! Please login.', 'Close', {
          duration: 3000,
          panelClass: 'success-snackbar'
        });
        if (formDir) {
          formDir.resetForm({ role: 'user' });
        } else {
          this.registerForm.reset({ role: 'user' });
        }

        this.loginForm.reset();

        this.switchMode('login');
        this.router.navigate(['/login']);
      },
      error: (err) => {
        const isTimeout = err?.name === 'TimeoutError';
        const message = isTimeout
          ? 'Server is not responding. Please try again.'
          : 'Registration failed. Please try again.';
        this.snackBar.open(message, 'Close', {
          duration: 3000,
          panelClass: 'error-snackbar'
        });
        console.error('Registration error:', err);
      }
    });
  }

  markFormGroupAsTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      formGroup.controls[key].markAsTouched();
    });
  }
}

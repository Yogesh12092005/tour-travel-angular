import { Component, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ApiService } from '../../services/api.service';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule } from '@angular/material/snack-bar';

interface LoginResponse {
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
    phone: string;
    role: string;
    status: string;
  };
}

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  templateUrl: './admin-login.component.html',
  styleUrls: ['./admin-login.component.scss']
})
export class AdminLoginComponent {
  loginForm: FormGroup;
  loading = false;
  hidePassword = true;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private apiService: ApiService,
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      // Force change detection before setting loading
      this.cdr.detectChanges();
      this.loading = true;
      console.log('Admin login attempt:', this.loginForm.value);
      
      this.apiService.login(this.loginForm.value).subscribe({
        next: (response: LoginResponse) => {
          console.log('Admin login successful:', response);
          this.loading = false;
          
          // Force change detection after loading state change
          this.cdr.detectChanges();
          
          // Validate admin role
          if (response.user && response.user.role === 'admin') {
            console.log('Admin role validated, setting token and user data');
            this.apiService.setToken(response.token);
            this.apiService.setCurrentUser(response.user);
            
            console.log('Token set, navigating to dashboard...');
            this.snackBar.open('Admin login successful!', 'Close', {
              duration: 3000,
              panelClass: ['success-snackbar']
            });
            
            // Navigate to dashboard
            this.router.navigate(['/dashboard']).then(navSuccess => {
              console.log('Navigation success:', navSuccess);
            }).catch(navError => {
              console.error('Navigation error:', navError);
            });
          } else {
            console.log('Access denied - not admin role:', response.user?.role);
            this.snackBar.open('Access denied. Admin privileges required.', 'Close', {
              duration: 5000,
              panelClass: ['error-snackbar']
            });
          }
        },
        error: (error: any) => {
          console.error('Admin login error:', error);
          this.loading = false;
          
          // Force change detection after loading state change
          this.cdr.detectChanges();
          
          let errorMessage = 'Login failed. Please check your credentials.';
          if (error.status === 401) {
            errorMessage = 'Invalid email or password.';
          } else if (error.status === 0) {
            errorMessage = 'Network error. Please check your connection.';
          }
          
          this.snackBar.open(errorMessage, 'Close', {
            duration: 5000,
            panelClass: ['error-snackbar']
          });
        }
      });
    }
  }

  togglePasswordVisibility(event?: Event): void {
    event?.preventDefault();
    event?.stopPropagation();
    this.hidePassword = !this.hidePassword;
    
    // Force change detection after state change
    this.cdr.detectChanges();
  }
}

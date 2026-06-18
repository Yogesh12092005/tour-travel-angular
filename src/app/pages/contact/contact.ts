import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../services/api';

@Component({
  selector: 'app-contact',
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    FormsModule,
    ReactiveFormsModule
  ],
  templateUrl: './contact.html',
  styleUrl: './contact.scss'
})
export class ContactComponent implements OnInit {
  contactForm: FormGroup;
  loading = false;
  submitting = false;
  
  constructor(
    private formBuilder: FormBuilder,
    private apiService: ApiService,
    private snackBar: MatSnackBar
  ) {
    this.contactForm = this.formBuilder.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      subject: ['', Validators.required],
      message: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    // Inquiry-only form
  }

  onSubmit(): void {
    if (this.contactForm.invalid) {
      this.markFormGroupAsTouched(this.contactForm);
      return;
    }

    this.submitting = true;
    const formData = this.contactForm.value;
    
    console.log('Submitting contact form:', formData);

    const contactData = {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      subject: formData.subject,
      message: formData.message
    };

    console.log('Contact data to send:', contactData);

    this.apiService.sendContactMessage(contactData).subscribe({
      next: (response) => {
        console.log('Contact submission response:', response);
        this.submitting = false;
        this.snackBar.open('Message sent successfully! We will contact you soon.', 'Close', {
          duration: 3000,
          panelClass: 'success-snackbar'
        });
        this.resetForm();
      },
      error: (err) => {
        console.error('Error sending contact:', err);
        this.submitting = false;
        
        // Show more detailed error message
        let errorMessage = 'Failed to send message. Please try again.';
        if (err.status === 0) {
          errorMessage = 'Network error. Please check your internet connection.';
        } else if (err.status === 400) {
          errorMessage = err.error?.message || 'Invalid data provided. Please check your form.';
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
    this.contactForm.reset();
  }

  markFormGroupAsTouched(formGroup: any): void {
    Object.keys(formGroup.controls).forEach(key => {
      formGroup.controls[key].markAsTouched();
    });
  }

}

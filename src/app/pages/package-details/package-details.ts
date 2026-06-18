import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, ParamMap } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Subject, forkJoin, of } from 'rxjs';
import { catchError, takeUntil, switchMap, startWith } from 'rxjs/operators';
import { ApiService } from '../../services/api';
import { Package } from '../../models/package';

@Component({
  selector: 'app-package-details',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './package-details.html',
  styleUrl: './package-details.scss'
})
export class PackageDetailsComponent implements OnInit, OnDestroy {
  loading = true;
  error: string | null = null;
  package: Package | null = null;
  reviews: any[] = [];

  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiService
  ) {}

  ngOnInit(): void {
    this.loading = true;
    this.error = null;
    
    // Enhanced route parameter subscription with proper initialization
    this.route.paramMap.pipe(
      takeUntil(this.destroy$),
      switchMap((params: ParamMap) => {
        const id = params.get('id');
        if (!id) {
          this.error = 'Package not found.';
          this.loading = false;
          return of(null);
        }
        return this.loadPackageData(id);
      })
    ).subscribe({
      next: (result) => {
        if (result) {
          this.package = result.pkg;
          this.reviews = result.reviews || [];
          
          if (!result.pkg) {
            this.error = 'Failed to load package details.';
          }
        }
        this.loading = false;
      },
      error: (err) => {
        console.error('Error in route subscription:', err);
        this.error = 'Failed to load package details.';
        this.loading = false;
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadPackageData(id: string) {
    return forkJoin({
      pkg: this.apiService.getPackage(id).pipe(
        catchError((err) => {
          console.error('Error loading package:', err);
          return of(null);
        })
      ),
      reviews: this.apiService.getApprovedPackageReviews(id).pipe(
        catchError((err) => {
          console.error('Error loading reviews:', err);
          return of([]);
        })
      )
    }).pipe(
      catchError((err) => {
        console.error('Error in forkJoin:', err);
        return of({ pkg: null, reviews: [] });
      })
    );
  }

  backToPackages(): void {
    this.router.navigate(['/packages']);
  }

  bookNow(): void {
    if (!this.apiService.isAuthenticated()) {
      this.router.navigate(['/login'], {
        queryParams: { message: 'Please register or login before booking.' }
      });
      return;
    }
    const id = this.package?._id || this.package?.id;
    if (!id) return;
    this.router.navigate(['/booking'], { queryParams: { packageId: id } });
  }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(price);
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

  getReviewStars(rating: number): number[] {
    const r = Number(rating) || 0;
    const filled = Math.max(0, Math.min(5, Math.floor(r)));
    return Array(filled).fill(0);
  }

  getReviewEmptyStars(rating: number): number[] {
    const r = Number(rating) || 0;
    const filled = Math.max(0, Math.min(5, Math.floor(r)));
    return Array(5 - filled).fill(0);
  }
}

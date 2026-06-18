import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, NavigationEnd } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiService } from '../../services/api';
import { Package } from '../../models/package';
import { filter, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-home',
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class HomeComponent implements OnInit, OnDestroy {
  featuredPackages: Package[] = [];
  loading: boolean = false;
  error: string = '';
  private destroy$ = new Subject<void>();
  private hasInitialLoad: boolean = false;

  constructor(
    private router: Router,
    private apiService: ApiService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Listen for route changes to reload data (but prevent double calls)
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        // Only reload if URL actually changed and no data exists
        if (this.router.url.startsWith('/home') && this.featuredPackages.length === 0) {
          // Small delay to prevent race with ngOnInit
          setTimeout(() => {
            this.loadFeaturedPackages();
          }, 100);
        }
      });
    
    this.loadFeaturedPackages();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadFeaturedPackages(): void {
    // Prevent multiple simultaneous calls
    if (this.loading) {
      console.log('Home: Already loading, skipping...');
      return;
    }
    
    this.loading = true;
    this.error = '';
    
    console.log('Home: Starting to load packages...'); // Debug log
    
    this.apiService.getPackages().subscribe({
      next: (packages) => {
        console.log('Home: Raw API response:', packages); // Debug log
        console.log('Home: Packages array length:', packages?.length || 0); // Debug log
        
        // Ensure packages is an array
        const packagesArray = Array.isArray(packages) ? packages : [];
        
        // Force change detection
        setTimeout(() => {
          this.featuredPackages = packagesArray.slice(0, 6);
          this.hasInitialLoad = true;
          this.loading = false;
          
          console.log('Home: Featured packages set:', this.featuredPackages); // Debug log
          console.log('Home: Initial load completed:', this.hasInitialLoad); // Debug log
          
          // Force UI update
          this.cdr.detectChanges();
        }, 0);
      },
      error: (err) => {
        console.error('Home: Error loading packages:', err);
        this.error = 'Failed to load packages. Please try again later.';
        this.loading = false;
      }
    });
  }

  navigateToPackages(): void {
    this.router.navigate(['/packages']);
  }

  navigateToContact(): void {
    this.router.navigate(['/contact']);
  }

  viewPackageDetails(packageId: string): void {
    // Ensure packageId exists before navigation
    if (!packageId) {
      console.error('Package ID is required for navigation');
      return;
    }
    
    // Use proper navigation with error handling
    this.router.navigate(['/packages', packageId]).catch(err => {
      console.error('Navigation error:', err);
      // Fallback: try alternative navigation
      window.history.pushState({}, '', `/packages/${packageId}`);
      window.location.reload();
    });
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
}

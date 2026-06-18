import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, NavigationEnd } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api';
import { Package } from '../../models/package';
import { filter, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-packages',
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    MatFormFieldModule,
    MatProgressSpinnerModule,
    FormsModule
  ],
  templateUrl: './packages.html',
  styleUrl: './packages.scss'
})
export class PackagesComponent implements OnInit, OnDestroy {
  packages: Package[] = [];
  filteredPackages: Package[] = [];
  loading = true;
  error: string | null = null;
  private destroy$ = new Subject<void>();
  
  // Filter properties
  searchTerm = '';
  selectedCategory = '';
  priceRange = '';
  sortBy = 'title';
  
  categories = [
    { value: '', label: 'All Categories' },
    { value: 'nature', label: 'Nature & Wildlife' },
    { value: 'adventure', label: 'Adventure' },
    { value: 'culture', label: 'Cultural' },
    { value: 'city', label: 'City Tours' },
    { value: 'beach', label: 'Beach & Island' },
    { value: 'romantic', label: 'Romantic Getaways' },
    { value: 'wildlife', label: 'Wildlife Safari' },
    { value: 'spiritual', label: 'Spiritual Journeys' },
    { value: 'hill-station', label: 'Hill Station' },
    { value: 'mountain', label: 'Mountain' },
    { value: 'honeymoon', label: 'Honeymoon' },
    { value: 'historical', label: 'Historical' },
    { value: 'heritage', label: 'Heritage' }
  ];
  
  priceRanges = [
    { value: '', label: 'All Prices' },
    { value: '0-20000', label: 'Under ₹20,000' },
    { value: '20000-40000', label: '₹20,000 - ₹40,000' },
    { value: '40000-60000', label: '₹40,000 - ₹60,000' },
    { value: '60000+', label: 'Above ₹60,000' }
  ];
  
  sortOptions = [
    { value: 'title', label: 'Name (A-Z)' },
    { value: 'price', label: 'Price (Low to High)' },
    { value: 'price-desc', label: 'Price (High to Low)' },
    { value: 'rating', label: 'Rating' },
    { value: 'duration', label: 'Duration' }
  ];

  constructor(
    private apiService: ApiService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      const q = (params.get('q') || '').trim();
      if (q !== this.searchTerm) {
        this.searchTerm = q;
        this.loadPackages();
      }
    });
    
    // Listen for route changes to reload data (but prevent double calls)
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        // Only reload if URL actually changed to different packages page
        if (this.router.url.startsWith('/packages') && !this.router.url.includes('/packages/')) {
          // Small delay to prevent race with ngOnInit
          setTimeout(() => {
            if (this.packages.length === 0) {
              this.loadPackages();
            }
          }, 100);
        }
      });
    
    this.loadPackages();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadPackages(): void {
    this.loading = true;
    this.error = null;
    
    this.apiService.getPackages(this.searchTerm).subscribe({
      next: (data) => {
        this.packages = data;
        this.filteredPackages = data;
        if (this.searchTerm) {
          this.applyFilters();
        }
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load packages. Please try again later.';
        this.loading = false;
        console.error('Error loading packages:', err);
      }
    });
  }

  applyFilters(): void {
    this.filteredPackages = this.packages.filter(pkg => {
      // Search filter
      const matchesSearch = !this.searchTerm || 
        pkg.title.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        pkg.description.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        pkg.location.toLowerCase().includes(this.searchTerm.toLowerCase());
      
      // Category filter
      const matchesCategory = !this.selectedCategory || pkg.category === this.selectedCategory;
      
      // Price filter
      let matchesPrice = true;
      if (this.priceRange) {
        const [min, max] = this.priceRange.split('-').map(p => p === '+' ? Infinity : parseInt(p));
        matchesPrice = pkg.price >= min && (max === undefined || pkg.price <= max);
      }
      
      return matchesSearch && matchesCategory && matchesPrice;
    });
    
    this.sortPackages();
  }

  sortPackages(): void {
    this.filteredPackages.sort((a, b) => {
      switch (this.sortBy) {
        case 'title':
          return a.title.localeCompare(b.title);
        case 'price':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'rating':
          return (b.rating || 0) - (a.rating || 0);
        case 'duration':
          return a.duration.localeCompare(b.duration);
        default:
          return 0;
      }
    });
  }

  onSearchChange(): void {
    this.applyFilters();
    const q = this.searchTerm.trim();
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { q: q || null },
      queryParamsHandling: 'merge',
      replaceUrl: true
    });
  }

  onCategoryChange(): void {
    this.applyFilters();
  }

  onPriceRangeChange(): void {
    this.applyFilters();
  }

  onSortChange(): void {
    this.sortPackages();
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedCategory = '';
    this.priceRange = '';
    this.sortBy = 'title';
    this.filteredPackages = [...this.packages];
    this.sortPackages();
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

  bookPackage(packageId: string): void {
    if (!this.apiService.isAuthenticated()) {
      this.router.navigate(['/login'], {
        queryParams: { message: 'Please register or login before booking.' }
      });
      return;
    }
    this.router.navigate(['/booking'], { queryParams: { packageId } });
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
}

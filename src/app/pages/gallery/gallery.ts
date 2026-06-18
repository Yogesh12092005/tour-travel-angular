import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, NavigationEnd } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api';
import { filter, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-gallery',
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatInputModule,
    MatFormFieldModule,
    MatSelectModule,
    FormsModule
  ],
  templateUrl: './gallery.html',
  styleUrl: './gallery.scss'
})
export class GalleryComponent implements OnInit, OnDestroy {
  galleryImages: any[] = [];
  filteredImages: any[] = [];
  loading = true;
  error: string | null = null;
  searchTerm = '';
  selectedTourType = '';
  searchTermError: string | null = null;
  private destroy$ = new Subject<void>();

  fallbackImageUrl = 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20width%3D%22800%22%20height%3D%22600%22%20viewBox%3D%220%200%20800%20600%22%3E%3Crect%20width%3D%22800%22%20height%3D%22600%22%20fill%3D%22%23e5e7eb%22/%3E%3Cpath%20d%3D%22M260%20410l85-110%2065%2080%2095-125%20155%20205H260z%22%20fill%3D%22%239ca3af%22/%3E%3Ccircle%20cx%3D%22310%22%20cy%3D%22240%22%20r%3D%2245%22%20fill%3D%22%239ca3af%22/%3E%3Ctext%20x%3D%22400%22%20y%3D%22520%22%20text-anchor%3D%22middle%22%20font-family%3D%22Arial%2C%20sans-serif%22%20font-size%3D%2224%22%20fill%3D%22%236b7280%22%3EImage%20not%20available%3C/text%3E%3C/svg%3E';
  
  tourTypes = [
    { value: '', label: 'All Tours' },
    { value: 'Hill Station', label: 'Hill Station' },
    { value: 'Beach', label: 'Beach' },
    { value: 'Adventure', label: 'Adventure' },
    { value: 'Honeymoon', label: 'Honeymoon' },
    { value: 'Cultural', label: 'Cultural' },
    { value: 'Wildlife', label: 'Wildlife' },
    { value: 'Spiritual', label: 'Spiritual' }
  ];

  constructor(private apiService: ApiService, private router: Router) {}

  ngOnInit(): void {
    // Listen for route changes to reload data (but prevent double calls)
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        // Only reload if URL actually changed and no data exists
        if (this.router.url.startsWith('/gallery') && this.galleryImages.length === 0) {
          // Small delay to prevent race with ngOnInit
          setTimeout(() => {
            this.loadGalleryImages();
          }, 100);
        }
      });
    
    this.loadGalleryImages();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadGalleryImages(): void {
    this.loading = true;
    this.error = null;
    
    this.apiService.getGalleryImages(this.selectedTourType || undefined).subscribe({
      next: (data) => {
        this.galleryImages = data;
        this.filteredImages = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load gallery images. Please try again later.';
        this.loading = false;
        console.error('Error loading gallery:', err);
      }
    });
  }

  applyFilters(): void {
    this.filteredImages = this.galleryImages.filter(image => {
      // Search filter
      const matchesSearch = !this.searchTerm || 
        image.title.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        image.description.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        (image.location || '').toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        (image.tourType || '').toLowerCase().includes(this.searchTerm.toLowerCase());
      
      // Tour type filter
      const matchesTourType = !this.selectedTourType || image.tourType === this.selectedTourType;
      
      return matchesSearch && matchesTourType;
    });
  }

  getTourTypeIcon(tourType: string | null | undefined): string {
    const value = (tourType || '').trim().toLowerCase();
    if (!value) return '🏷️';

    switch (value) {
      case 'hill station':
        return '🌄';
      case 'beach':
        return '🏖️';
      case 'adventure':
        return '🧗';
      case 'honeymoon':
        return '❤️';
      case 'cultural':
        return '🏛️';
      case 'wildlife':
        return '🐅';
      case 'spiritual':
        return '🛕';
      default:
        return '🏷️';
    }
  }

  onSearchChange(): void {
    this.applyFilters();
  }

  onTourTypeChange(): void {
    this.loadGalleryImages();
  }

  clearFilters(): void {
    // Reset all filter values to default
    this.searchTerm = '';
    this.selectedTourType = '';
    this.searchTermError = null;
    
    // Reload gallery images to show all available images
    this.loadGalleryImages();
  }

  clearInputError(): void {
    this.searchTermError = null;
  }

  openImageModal(image: any): void {
    // Implement image modal functionality
    console.log('Opening image modal:', image);
  }

  onImgError(event: Event): void {
    const target = event.target as HTMLImageElement | null;
    if (!target) return;
    target.onerror = null;
    target.src = this.fallbackImageUrl;
  }

  downloadImage(image: any): void {
    // Implement image download functionality
    const link = document.createElement('a');
    link.href = image.url || image.image;
    link.download = image.title;
    link.target = '_blank';
    link.click();
  }

  shareImage(image: any): void {
    // Implement image share functionality
    const imageUrl = image.url || image.image;
    if (navigator.share) {
      navigator.share({
        title: image.title,
        text: image.description,
        url: imageUrl
      });
    } else {
        // Fallback for browsers that don't support Web Share API
        const url = encodeURIComponent(imageUrl);
        const title = encodeURIComponent(image.title);
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}&quote=${title}`, '_blank');
    }
  }
}

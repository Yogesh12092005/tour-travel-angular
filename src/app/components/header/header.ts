import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDividerModule } from '@angular/material/divider';
import { ApiService } from '../../services/api';
import { User } from '../../models/user';
import { Package } from '../../models/package';

@Component({
  selector: 'app-header',
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatToolbarModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatFormFieldModule,
    MatInputModule,
    MatDividerModule
  ],
  templateUrl: './header.html',
  styleUrl: './header.scss'
})
export class HeaderComponent {
  @Output() search = new EventEmitter<string>();
  
  searchQuery: string = '';
  isMenuOpen: boolean = false;
  showUserMenu: boolean = false;
  currentUser: Partial<User> | null = null;
  isLoggedIn: boolean = false;
  
  // Modern search properties
  showSuggestions: boolean = false;
  filteredSuggestions: Package[] = [];
  private searchSuggestions: Package[] = [];
  private searchSubject: any = null;
  private searchCache: Map<string, Package[]> = new Map();
  noPackagesFound: boolean = false;

  constructor(
    private router: Router,
    private apiService: ApiService
  ) {
    this.checkAuthStatus();
    // Listen for route changes to update auth status
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.checkAuthStatus();
        this.closeMenus();
      }
    });
  }

  checkAuthStatus(): void {
    const userToken = this.apiService.getUserToken();

    this.isLoggedIn = !!userToken;

    if (!userToken) {
      this.currentUser = null;
      return;
    }

    const userData = this.apiService.getCurrentUserData();
    if (userData) {
      this.currentUser = {
        ...userData,
        name: userData.fullName || userData.name || 'User'
      };
    } else {
      this.currentUser = { name: 'User' };
    }
  }

  onSearch(): void {
    const term = this.searchQuery.trim();
    if (!term) return;
    this.search.emit(term);
    this.router.navigate(['/packages'], { queryParams: { q: term } });
    this.closeMenus();
  }

  closeMenus(): void {
    this.isMenuOpen = false;
    this.showUserMenu = false;
  }

  navigateTo(page: string): void {
    if (page.startsWith('/')) {
      this.router.navigateByUrl(page);
    } else {
      this.router.navigate([page]);
    }
    this.closeMenus();
  }

  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }

  toggleUserMenu(): void {
    this.showUserMenu = !this.showUserMenu;
  }

  logout(): void {
    this.apiService.removeToken();
    this.isLoggedIn = false;
    this.currentUser = null;
    this.closeMenus();
    this.router.navigate(['/home']);
  }

  showRegisterForm(): void {
    // Emit event or open register modal
    console.log('Show register form');
  }

  // Modern search methods
  onSearchInput(event: any): void {
    const query = event.target.value.toLowerCase().trim();
    
    if (query) {
      // Check cache first
      if (this.searchCache.has(query)) {
        this.filteredSuggestions = this.searchCache.get(query) || [];
        this.noPackagesFound = this.filteredSuggestions.length === 0;
        this.showSuggestions = true;
        return;
      }
      
      // Search packages from API for prefix matches
      this.apiService.getPackages().subscribe({
        next: (packages) => {
          // Filter for packages whose titles start with the query (case-insensitive)
          const prefixMatches = packages.filter(pkg => 
            pkg.available !== false && 
            pkg.title.toLowerCase().startsWith(query)
          );
          
          this.filteredSuggestions = prefixMatches;
          this.noPackagesFound = prefixMatches.length === 0;
          this.searchCache.set(query, prefixMatches);
          this.showSuggestions = true;
        },
        error: (err) => {
          console.error('Error searching packages:', err);
          this.filteredSuggestions = [];
          this.noPackagesFound = true;
          this.showSuggestions = true;
        }
      });
    } else {
      this.filteredSuggestions = [];
      this.noPackagesFound = false;
      this.showSuggestions = false;
    }
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.filteredSuggestions = [];
    this.showSuggestions = false;
    this.noPackagesFound = false;
    this.searchCache.clear();
  }

  selectSuggestion(pkg: Package): void {
    this.searchQuery = pkg.title;
    this.filteredSuggestions = [];
    this.showSuggestions = false;
    // Navigate to package details
    this.router.navigate(['/packages', pkg._id || pkg.id]);
  }

  hideSuggestions(): void {
    // Delay hiding to allow click events on suggestions
    setTimeout(() => {
      this.showSuggestions = false;
    }, 200);
  }
}

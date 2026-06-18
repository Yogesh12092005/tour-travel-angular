import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../services/api.service';

@Injectable({
  providedIn: 'root'
})
export class AdminAuthGuard {
  constructor(
    private router: Router,
    private apiService: ApiService
  ) {}

  canActivate(): boolean {
    const token = this.apiService.getToken();
    const currentUser = this.apiService.getCurrentUserData();
    
    if (!token || !currentUser) {
      this.router.navigate(['/login']);
      return false;
    }
    
    // Check if user has admin role
    if (currentUser.role !== 'admin') {
      this.router.navigate(['/login']);
      return false;
    }
    
    return true;
  }
}

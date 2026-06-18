import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { MatToolbarModule } from '@angular/material/toolbar';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatTabsModule,
    MatToolbarModule
  ],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.scss']
})
export class AdminDashboardComponent implements OnInit {
  displayedColumns = ['name', 'email', 'role', 'status', 'actions'];
  users: any[] = [];
  currentUser: any = null;
  stats = {
    totalUsers: 150,
    totalBookings: 89,
    activePackages: 12,
    revenue: 45678
  };

  constructor(
    private router: Router,
    private apiService: ApiService
  ) {}

  ngOnInit(): void {
    console.log('AdminDashboardComponent initialized');
    this.currentUser = this.apiService.getCurrentUserData();
    console.log('Current user:', this.currentUser);
    this.loadUsers();
  }

  loadUsers(): void {
    this.apiService.getUsers().subscribe({
      next: (users) => {
        this.users = users;
        this.stats.totalUsers = users.length;
      },
      error: (error) => {
        console.error('Error loading users:', error);
      }
    });
  }

  logout(): void {
    this.apiService.removeToken();
    this.apiService.setCurrentUser(null);
    this.router.navigate(['/login']);
  }

  editUser(user: any): void {
    console.log('Edit user:', user);
    // Implement edit functionality
  }

  deleteUser(user: any): void {
    if (confirm(`Are you sure you want to delete user ${user.name}?`)) {
      this.apiService.deleteUser(user.id).subscribe({
        next: () => {
          this.loadUsers(); // Refresh user list
        },
        error: (error) => {
          console.error('Error deleting user:', error);
        }
      });
    }
  }
}

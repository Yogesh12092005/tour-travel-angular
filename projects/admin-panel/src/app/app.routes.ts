import { Routes } from '@angular/router';
import { AdminAuthGuard } from './guards/admin-auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () => import('./components/admin-login/admin-login.component').then(c => c.AdminLoginComponent)
  },
  {
    path: 'dashboard',
    canActivate: [AdminAuthGuard],
    loadComponent: () => import('./components/admin-layout/admin-layout.component').then(c => c.AdminLayoutComponent),
    children: [
      { path: '', redirectTo: 'overview', pathMatch: 'full' },
      {
        path: 'overview',
        loadComponent: () => import('./components/admin-overview/admin-overview.component').then(c => c.AdminOverviewComponent)
      },
      {
        path: 'users',
        loadComponent: () => import('./components/admin-users/admin-users.component').then(c => c.AdminUsersComponent)
      },
      {
        path: 'gallery',
        loadComponent: () => import('./components/admin-gallery/admin-gallery.component').then(c => c.AdminGalleryComponent)
      },
      {
        path: 'packages',
        loadComponent: () => import('./components/admin-packages/admin-packages.component').then(c => c.AdminPackagesComponent)
      },
      {
        path: 'booking',
        loadComponent: () => import('./components/admin-booking/admin-booking.component').then(c => c.AdminBookingComponent)
      },
      {
        path: 'reviews',
        loadComponent: () => import('./components/admin-reviews/admin-reviews.component').then(c => c.AdminReviewsComponent)
      },
      {
        path: 'contact',
        loadComponent: () => import('./components/admin-contact/admin-contact.component').then(c => c.AdminContactComponent)
      }
    ]
  },
  { path: '**', redirectTo: '/login' }
];

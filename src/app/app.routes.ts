import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home';
import { AboutComponent } from './pages/about/about';
import { PackagesComponent } from './pages/packages/packages';
import { GalleryComponent } from './pages/gallery/gallery';
import { ContactComponent } from './pages/contact/contact';
import { BookingComponent } from './pages/booking/booking';
import { PaymentComponent } from './pages/payment/payment.component';
import { BookingSuccessComponent } from './pages/booking-success/booking-success.component';
import { LoginComponent } from './pages/login/login';
import { UserGuard } from './user/user.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/home', pathMatch: 'full' },
  { path: 'home', component: HomeComponent },
  { path: 'about', component: AboutComponent },
  { 
    path: 'packages', 
    component: PackagesComponent,
    data: { reloadOnNavigation: true }
  },
  { path: 'packages/:id', loadComponent: () => import('./pages/package-details/package-details').then(c => c.PackageDetailsComponent) },
  { 
    path: 'gallery', 
    component: GalleryComponent,
    data: { reloadOnNavigation: true }
  },
  { path: 'booking', component: BookingComponent },
  { path: 'payment', component: PaymentComponent },
  { path: 'booking-success', component: BookingSuccessComponent },
  { path: 'contact', component: ContactComponent },
  { path: 'login', component: LoginComponent },
  { path: 'auth', loadComponent: () => import('./auth/auth.component').then(c => c.AuthComponent) },
  { path: 'user/profile', canActivate: [UserGuard], loadComponent: () => import('./user/user-profile.component').then(c => c.UserProfileComponent) },
  { path: '**', redirectTo: '/home' }
];

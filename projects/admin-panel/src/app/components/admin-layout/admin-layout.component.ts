import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterModule, RouterOutlet } from '@angular/router';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { LayoutModule } from '@angular/cdk/layout';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    RouterOutlet,
    LayoutModule,
    MatSidenavModule,
    MatToolbarModule,
    MatIconModule,
    MatListModule,
    MatButtonModule,
    MatDividerModule
  ],
  templateUrl: './admin-layout.component.html',
  styleUrls: ['./admin-layout.component.scss']
})
export class AdminLayoutComponent implements OnInit {
  isSidenavOpen = true;
  isHandset = false;
  currentUser: any = null;

  menuItems = [
    { icon: 'dashboard', label: 'Overview', route: '/dashboard/overview' },
    { icon: 'people', label: 'Users', route: '/dashboard/users' },
    { icon: 'photo_library', label: 'Gallery', route: '/dashboard/gallery' },
    { icon: 'travel_explore', label: 'Packages', route: '/dashboard/packages' },
    { icon: 'event', label: 'Booking', route: '/dashboard/booking' },
    { icon: 'rate_review', label: 'Reviews', route: '/dashboard/reviews' },
    { icon: 'contact_mail', label: 'Contact', route: '/dashboard/contact' }
  ];

  constructor(
    private router: Router,
    private apiService: ApiService,
    private breakpointObserver: BreakpointObserver
  ) {}

  ngOnInit(): void {
    this.currentUser = this.apiService.getCurrentUserData();
    this.breakpointObserver.observe([Breakpoints.Handset]).subscribe(result => {
      this.isHandset = result.matches;
      this.isSidenavOpen = !this.isHandset;
    });

    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.closeSidenavOnNavigate();
      }
    });
  }

  toggleSidenav(): void {
    this.isSidenavOpen = !this.isSidenavOpen;
  }

  closeSidenavOnNavigate(): void {
    if (this.isHandset) {
      this.isSidenavOpen = false;
    }
  }

  logout(): void {
    this.apiService.removeToken();
    this.router.navigate(['/login']);
  }
}

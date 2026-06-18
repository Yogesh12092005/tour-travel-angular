import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { Router, NavigationEnd } from '@angular/router';
import { filter, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-about',
  imports: [CommonModule, MatCardModule, MatIconModule, MatButtonModule],
  templateUrl: './about.html',
  styleUrl: './about.scss',
})
export class AboutComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  constructor(private readonly router: Router) {}

  ngOnInit(): void {
    // Listen for route changes
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        // About page doesn't need data reload, but we can track route changes
        console.log('About page loaded');
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  companyInfo = {
    name: 'YSR Tour & Travels',
    founded: 2025,
    employees: 20,
    offices: 7,
    satisfiedCustomers: 1500,
    toursCompleted: 150
  };

 features = [
  {
    icon:'verified',
    title:'Expert Guides',
    description:'Professional and experienced tour guides who know the destinations inside out.'
  },
  {
    icon:'security',
    title:'Safe Travel',
    description:'Your safety is our priority with comprehensive travel insurance included.'
  },
  {
    icon:'support_agent',
    title:'24/7 Support',
    description:'Round-the-clock customer support during your entire journey.'
  },
  {
    icon:'savings',
    title:'Best Prices',
    description:'Competitive pricing with no hidden costs or surprise charges.'
  },
  {
    icon:'hotel',
    title:'Quality Accommodation',
    description:'Handpicked hotels and resorts for comfortable stays.'
  },
  {
    icon:'restaurant',
    title:'Local Cuisine',
    description:'Experience authentic local food and culinary traditions.'
  }
];

  // teamMembers = [
  //   {
  //     name: 'Rohit Sharma',
  //     position: 'Founder & CEO',
  //     image: '/assets/team/ceo.jpg',
  //     bio: 'With over 15 years of experience in the travel industry, Rohit founded YSR Tours with a vision to provide unforgettable travel experiences.'
  //   },
  //   {
  //     name: 'Priya Patel',
  //     position: 'Operations Manager',
  //     image: '/assets/team/operations.jpg',
  //     bio: 'Priya ensures smooth operations and exceptional service delivery for all our tours.'
  //   },
  //   {
  //     name: 'Amit Kumar',
  //     position: 'Lead Tour Guide',
  //     image: '/assets/team/guide.jpg',
  //     bio: 'Amit leads our team of expert guides with extensive knowledge of Indian destinations.'
  //   },
  //   {
  //     name: 'Sneha Reddy',
  //     position: 'Customer Relations',
  //     image: '/assets/team/customer.jpg',
  //     bio: 'Sneha heads our customer service team, ensuring every client has a memorable experience.'
  //   }
  // ];

  milestones = [
    { year: 2010, event: 'YSR Tours founded with a small team of 5 people' },
    { year: 2015, event: 'Expanded operations to 5 major Indian cities' },
    { year: 2018, event: 'Served 10,000+ happy customers' },
    { year: 2020, event: 'Launched international tour packages' },
    { year: 2023, event: 'Awarded Best Travel Agency in India' },
    { year: 2024, event: 'Expanded to 12 offices across India' }
  ];

  goToPackages(): void {
    void this.router.navigate(['/packages']);
  }

}

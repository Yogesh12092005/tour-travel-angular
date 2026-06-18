import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-footer',
  imports: [
    CommonModule,
    MatIconModule,
    MatButtonModule
  ],
  templateUrl: './footer.html',
  styleUrl: './footer.scss'
})
export class FooterComponent {

  constructor(private router: Router) {}

  navigateTo(page: string): void {
    this.router.navigate([page]);
  }

  getCurrentYear(): number {
    return new Date().getFullYear();
  }

  openSocialMedia(platform: string): void {
    const urls: { [key: string]: string } = {
      facebook: 'https://www.facebook.com/ysrtours',
      twitter: 'https://www.twitter.com/ysrtours',
      instagram: 'https://www.instagram.com/ysrtours',
      youtube: 'https://www.youtube.com/@ysrtours'
    };
    
    if (urls[platform]) {
      window.open(urls[platform], '_blank');
    }
  }
}

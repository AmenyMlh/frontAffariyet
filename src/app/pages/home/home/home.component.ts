import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent {
  images: string[] = [
    'assets/images/home1.jpg',
    'assets/images/home2.jpg',
    'assets/images/home3.jpg',
    'assets/images/home4.jpg'
  ];
  currentImageIndex: number = 0;
  isAuthenticated: boolean = false;

  constructor(private router: Router) {}

  ngOnInit(): void {
    setInterval(() => {
      this.currentImageIndex = (this.currentImageIndex + 1) % this.images.length;
      const heroSection = document.querySelector('.hero-section') as HTMLElement;
      if (heroSection) {
        heroSection.style.backgroundImage = `url(${this.images[this.currentImageIndex]})`;
      }
          }, 3000); 
  }
  navigateToListings() {
    this.router.navigate(['/listings']);
  }
  navigateToLogin() {
    this.router.navigate(['/auth/login']);
  }
  navigateToRegister() {
    this.router.navigate(['/auth/register']);
  }
}

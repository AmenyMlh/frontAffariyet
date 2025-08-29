import { Injectable } from '@angular/core';
import { Property } from 'src/app/core/models/property.model';

@Injectable({
  providedIn: 'root',
})
export class FavoriteService {
  private favorites: Property[] = [];

  constructor() {
    this.loadFavorites(); 
  }

 
  private loadFavorites(): void {
    const storedFavorites = localStorage.getItem('favorites');
    if (storedFavorites) {
      this.favorites = JSON.parse(storedFavorites);
    }
  }

  
  getFavorites(): Property[] {
    return this.favorites;
  }

  toggleFavorite(property: Property): void {
    const index = this.favorites.findIndex(fav => fav.id === property.id);
    if (index === -1) {
      this.favorites.push(property);
    } else {
      this.favorites.splice(index, 1);
    }
    this.saveFavorites();
  }

  private saveFavorites(): void {
    localStorage.setItem('favorites', JSON.stringify(this.favorites));
  }

  isFavorite(property: Property): boolean {
    return this.favorites.some(fav => fav.id === property.id);
  }

  removeFromFavorites(property: Property): void {
    this.favorites = this.favorites.filter(fav => fav.id !== property.id);
    this.saveFavorites();
  }
}

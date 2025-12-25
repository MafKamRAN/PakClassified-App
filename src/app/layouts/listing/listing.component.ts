import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PageHeroComponent } from '../pagehero/pagehero.component';
import { ApiService } from '../../Services/apiservice/api.service';
import { AdvertisementRead } from '../../models/pakclassified/pakclassified.models';

@Component({
  selector: 'app-listings',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeroComponent, RouterLink],
  templateUrl: './listing.component.html',
  styleUrls: ['./listing.component.css']
})
export class ListingsComponent implements OnInit {

  // Dependencies
  private apiService = inject(ApiService); 
  private route = inject(ActivatedRoute);

  // Filter State
  searchKeyword: string = '';
  selectedCategory: string = 'All';
  selectedCity: string = 'All';

  // Data Containers
  allItems: AdvertisementRead[] = []; 
  filteredItems: AdvertisementRead[] = [];
  categories: any[] = []; // Store DB categories here

  ngOnInit() {
    this.loadCategories(); // 1. Load Categories first
    this.loadListings();   // 2. Then Load Listings
  }

  loadCategories() {
    // Fetch categories dynamically like in your modal
    this.apiService.getCategories().subscribe({
      next: (res: any) => {
        this.categories = res.$values || res;
      },
      error: (err) => console.error('Failed to load categories', err)
    });
  }

  loadListings() {
    this.apiService.getListings().subscribe({
      next: (response: any) => {
        // Handle .NET ReferenceHandler format ($values)
        this.allItems = response.$values || response; 
        
        // Initial filter application
        this.checkRouteParams();
      },
      error: (err) => console.error('API Error:', err)
    });
  }

  checkRouteParams() {
    this.route.queryParams.subscribe(params => {
      // Prioritize subCategory from Category Grid, then keyword from Search
      this.searchKeyword = params['subCategory'] || params['keyword'] || '';
      
      // If a category param exists, use it; otherwise default to 'All'
      this.selectedCategory = params['category'] || 'All';
      this.selectedCity = params['city'] || 'All';

      this.applyFilters();
    });
  }

  applyFilters() {
    console.log('--- START FILTERING ---');
    const term = this.searchKeyword.toLowerCase().trim();

    this.filteredItems = this.allItems.filter((item: any) => {
      
      // ✅ THE FIX: Look deeper into the SubCategory relationship
      const itemCategory = item.categoryName // 1. Check if flattened in DTO
                        || item.advertisementCategory?.name // 2. Check direct link
                        || item.subCategory?.advertisementCategory?.name // 3. Check via SubCategory (Likely this one!)
                        || 'Uncategorized';

      // Debugging: This will now show you the correct category found
      console.log(`Item: ${item.name} | Found Category: ${itemCategory}`);

      // 1. Keyword Match
      const matchKeyword = !term || 
        (item.name?.toLowerCase().includes(term)) || 
        (item.description?.toLowerCase().includes(term));

      // 2. Category Match
      const matchCategory = this.selectedCategory === 'All' || 
                            itemCategory === this.selectedCategory;

      return matchKeyword && matchCategory;
    });
  }
  getRemainingTime(endsOn: string): string {
    const end = new Date(endsOn).getTime();
    const now = new Date().getTime();
    const diff = end - now;

    if (diff <= 0) return 'Expired';

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

    if (days > 0) return `${days} Days Left`;
    return `${hours} Hours Left`;
  }
}
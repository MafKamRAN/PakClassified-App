import { Component, ViewChild, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CategoryGridComponent } from '../category-grid/category-grid.component';
import { LatestPostingComponent } from '../../shared/components/latest-posting/latest-posting.component';
import { HeroComponent } from '../../shared/components/hero/hero.component';
import { SearchComponent } from '../../shared/components/search/search.component';
import { ApiService } from '../../Services/apiservice/api.service'; 
import { AdvertisementRead } from '../../models/pakclassified/pakclassified.models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule, 
    CategoryGridComponent,
    HeroComponent,
    LatestPostingComponent,
    SearchComponent
  ], 
  templateUrl: './home.component.html'
})
export class HomeComponent implements OnInit {
  
  private apiService = inject(ApiService);

  @ViewChild(CategoryGridComponent) categoryGrid!: CategoryGridComponent;

  // Real data container
  currentListings: AdvertisementRead[] = [];

  ngOnInit() {
    this.loadLatestPostings();
  }

  loadLatestPostings() {
    // ✅ CHANGED: Pass 'Latest' as the argument here
    this.apiService.getListings('Latest').subscribe({
      next: (response: any) => {
        // Handle .NET proxy format ($values) or standard array
        const ads = response.$values || response;
        
        // We set the ads directly. 
        // Since the Backend is now filtering for "Latest", we might not need slice(0,4) 
        // unless you strictly want only 4 items even if there are 20 "Latest" ads.
        this.currentListings = ads.slice(0, 6); 
      },
      error: (err) => console.error('Error loading latest ads:', err)
    });
  }

  handleSearch(criteria: any) {
    console.log('Home received search:', criteria);
    this.categoryGrid.applyFilter(criteria);
  }
}
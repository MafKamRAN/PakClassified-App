import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../Services/apiservice/api.service';
import { AdvertisementSubCategory } from '../../models/pakclassified/pakclassified.models';

@Component({
  selector: 'app-category-grid',
  standalone: true,
  imports: [CommonModule, RouterLink], 
  templateUrl: './category-grid.component.html',
  styleUrls: ['./category-grid.component.css']
})
export class CategoryGridComponent implements OnInit {
  private apiService = inject(ApiService);

  // Extended Icon Mapping
  private iconMap: { [key: string]: string } = {
    'SUV': 'https://cdn-icons-png.flaticon.com/512/3202/3202926.png',
    'Sedan': 'https://cdn-icons-png.flaticon.com/512/55/55283.png',
    'Hybrid': 'https://cdn-icons-png.flaticon.com/512/5035/5035162.png',
    'Sports': 'https://cdn-icons-png.flaticon.com/512/89/89102.png',
    'Luxury': 'https://cdn-icons-png.flaticon.com/512/55/55281.png',
    'Truck': 'https://cdn-icons-png.flaticon.com/512/2555/2555013.png',
    'Convertible': 'https://cdn-icons-png.flaticon.com/512/3202/3202028.png',
    'Van': 'https://cdn-icons-png.flaticon.com/512/2554/2554936.png',
    'Motorcycle': 'https://cdn-icons-png.flaticon.com/512/1063/1063376.png',
    'Default': 'https://cdn-icons-png.flaticon.com/512/741/741407.png'
  };

  allCategories: any[] = [];
  displayedCategories: any[] = [];

  ngOnInit() {
    this.apiService.getAllSubCategories().subscribe({
      next: (data: AdvertisementSubCategory[]) => {
        const rawItems = (data as any).$values || data;

        this.allCategories = rawItems.map((item: AdvertisementSubCategory) => ({
          name: item.name,
          // Check exact match, then check if key includes part of name, else Default
          icon: this.getIconForCategory(item.name),
          type: item.name
        }));

        this.displayedCategories = [...this.allCategories];
      },
      error: (err) => console.error('Error fetching subcategories:', err)
    });
  }

  // Helper to find best icon
  getIconForCategory(name: string): string {
    if (this.iconMap[name]) return this.iconMap[name];
    
    // Try to find partial match (e.g. "Luxury Car" matches "Luxury")
    const foundKey = Object.keys(this.iconMap).find(key => name.includes(key));
    return foundKey ? this.iconMap[foundKey] : this.iconMap['Default'];
  }

  applyFilter(criteria: any) {
    if(!criteria || !criteria.keyword) {
         this.displayedCategories = [...this.allCategories];
         return;
    }
    
    const term = criteria.keyword.toLowerCase().trim();
    
    if (!term) {
      this.displayedCategories = [...this.allCategories];
      return;
    }

    this.displayedCategories = this.allCategories.filter(cat => 
      cat.name.toLowerCase().includes(term)
    );
  }
}
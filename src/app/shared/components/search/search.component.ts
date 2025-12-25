import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './search.component.html'
})
export class SearchComponent {
  
  keyword: string = '';
  selectedCategory: string = '';
  selectedCity: string = '';

  // 🟢 Output Event to send data to Home Component
  @Output() searchEvent = new EventEmitter<any>();

  categories = [{ name: 'Vehicles' }, { name: 'Electronics' }, { name: 'Property' }];
  cities = ['Lahore', 'Karachi', 'Islamabad'];

  search() {
    // Emit the data locally instead of navigating away
    this.searchEvent.emit({
      keyword: this.keyword,
      category: this.selectedCategory,
      city: this.selectedCity
    });
  }
}
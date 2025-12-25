import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router'; 
import { AdvertisementRead } from '../../../models/pakclassified/pakclassified.models';

@Component({
  selector: 'app-latest-posting',
  standalone: true,
  imports: [CommonModule, RouterLink], 
  templateUrl: './latest-posting.component.html',
  styleUrl: './latest-posting.component.css'
})
export class LatestPostingComponent {

  @Input() sectionTitle: string = 'Latest Postings';
  
  // 🟢 Use strict typing
  @Input() listings: AdvertisementRead[] = [];
  getRemainingTime(endsOn: string): string {
    if(!endsOn) return '';
    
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
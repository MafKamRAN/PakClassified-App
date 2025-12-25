import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PageHeroComponent } from '../pagehero/pagehero.component';
import { ApiService } from '../../Services/apiservice/api.service'; // Adjust path
import { AdvertisementRead } from '../../models/pakclassified/pakclassified.models';

@Component({
  selector: 'app-ad-details',
  standalone: true,
  imports: [CommonModule, PageHeroComponent, RouterLink],
  templateUrl: './ad-details.component.html',
  styleUrls: ['./ad-details.component.css']
})
export class AdDetailsComponent implements OnInit {

  private route = inject(ActivatedRoute);
  private apiService = inject(ApiService);
  
  // 🟢 Use real Model type
  ad: AdvertisementRead | null = null; 
  isLoading = true;

  ngOnInit() {
    // 1. Get the ID from the URL
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (id) {
      // 2. Fetch specific ad data from Backend
      this.apiService.getAdById(id).subscribe({
        next: (response: any) => {
          // Handle .NET proxy if enabled, otherwise direct response
          this.ad = response.$values ? response.$values : response;
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Error fetching ad details:', err);
          this.isLoading = false;
        }
      });
    }
  }
}
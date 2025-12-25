import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PageHeroComponent } from '../pagehero/pagehero.component';
import { PostAdComponent } from '../post-advertisement/post-advertisement.component';
import { AuthService } from '../../Services/authenticationservice/authservice.service';
import { ApiService } from '../../Services/apiservice/api.service';
import { User } from '../../models/userentities/userentities.models';
import { AdvertisementRead } from '../../models/pakclassified/pakclassified.models';
import { ToastrService } from 'ngx-toastr';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-user-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, PageHeroComponent, PostAdComponent],
  templateUrl: './userdashboard.component.html',
  styleUrls: ['./userdashboard.component.css']
})
export class UserDashboardComponent implements OnInit {
  
  private toastr = inject(ToastrService);
  authService = inject(AuthService);
  apiService = inject(ApiService);
  router = inject(Router);

  isEditingProfile = false;
  isPostAdVisible = false;
  selectedAdForEdit: any = null;

  userProfile: User | null = null;
  userRole: string = ''; 
  currentUserId: number | null = null; // Store ID for reloading
  
  myAds = signal<AdvertisementRead[]>([]);
  
  selectedFile: File | null = null;
  imagePreviewUrl: string | ArrayBuffer | null = null; 

  backendUrl = 'https://localhost:7141/'; 

  ngOnInit() {
    const currentUser = this.authService.currentUser();
    if (currentUser) {
      this.userRole = this.authService.getRole();
      this.currentUserId = currentUser.id;
      this.loadDashboardData(currentUser.id);
    } else {
      this.router.navigate(['/login']);
    }
  }

  loadDashboardData(userId: number) {
    this.apiService.getUserById(userId).subscribe({
      next: (res: any) => {
        console.log('🔥 CLEAN API RESPONSE:', res); 
        this.userProfile = res;
        this.myAds.set(res.advertisements || res.Advertisements || []);
      },
      error: (err) => {
        console.error('Dashboard Load Error:', err);
        this.toastr.error('Failed to load dashboard data.', 'Error');
      }
    });
  }

  // --- ACTIONS ---

  toggleEditProfile() {
    this.isEditingProfile = !this.isEditingProfile;
    if (!this.isEditingProfile) {
        this.imagePreviewUrl = null;
        this.selectedFile = null;
    }
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      const reader = new FileReader();
      reader.onload = () => { this.imagePreviewUrl = reader.result; };
      reader.readAsDataURL(file);
    }
  }

  saveProfile() {
    if (!this.userProfile) return;
    const formData = new FormData();
    formData.append('Name', this.userProfile.name || '');
    formData.append('ContactNumber', this.userProfile.contactNumber || '');
    formData.append('Email', this.userProfile.email || '');
    if (this.userProfile.dateOfBirth) formData.append('DateOfBirth', this.userProfile.dateOfBirth.toString());
    if (this.selectedFile) formData.append('ImageFile', this.selectedFile);

    this.apiService.updateUser(this.userProfile.id, formData).subscribe({
      next: (res: any) => {
        this.toastr.success('Profile updated successfully!', 'Success');
        this.isEditingProfile = false;
        this.userProfile = res;
        this.imagePreviewUrl = null;
        this.selectedFile = null;
      },
      error: (err: any) => this.toastr.error('Failed to update profile.', 'Error')
    });
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  // --- AD HANDLERS ---
  openPostAd() {
    this.selectedAdForEdit = null;
    this.isPostAdVisible = true;
  }

  openEditAd(ad: AdvertisementRead) {
    this.selectedAdForEdit = ad;
    this.isPostAdVisible = true;
  }

  closePostAd() {
    this.isPostAdVisible = false;
    this.selectedAdForEdit = null;
    if(this.currentUserId) this.loadDashboardData(this.currentUserId);
  }

  deleteAd(id: number) {
    Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!'
    }).then((result) => {
      if (result.isConfirmed) {
        this.apiService.deleteAdvertisement(id).subscribe({
          next: () => {
            this.myAds.update(ads => ads.filter(ad => ad.id !== id));
            this.toastr.success('Advertisement deleted successfully', 'Deleted!');
          },
          error: (err) => this.toastr.error('Failed to delete advertisement', 'Error')
        });
      }
    });
  }

  // --- HELPER METHODS ---

  formatDateForInput(dateString: string | undefined): string {
    if (!dateString) return '';
    return dateString.split('T')[0];
  }

  getImageUrl(imagePath: string | null | undefined): string {
    if (!imagePath) return 'assets/placeholder.jpg';
    if (imagePath.startsWith('http')) return imagePath;
    return `${this.backendUrl}${imagePath}`;
  }

  isExpired(endsOn: string): boolean {
    if (!endsOn) return false;
    const end = new Date(endsOn).getTime();
    const now = new Date().getTime();
    return end <= now;
  }

  getDaysLeft(endsOn: string): string {
    if (this.isExpired(endsOn)) return '0';
    
    const end = new Date(endsOn).getTime();
    const now = new Date().getTime();
    const diff = end - now;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    return days.toString();
  }

  renewAd(ad: any) {
    Swal.fire({
      title: 'Renew Advertisement?',
      text: "This will extend your ad for 30 days.",
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#28a745',
      confirmButtonText: 'Yes, Renew it!'
    }).then((result) => {
      if (result.isConfirmed) {
         this.apiService.renewAdvertisement(ad.id).subscribe({
          next: (res) => {
            this.toastr.success('Ad Renewed Successfully!', 'Success');
            if (this.currentUserId) this.loadDashboardData(this.currentUserId);
          },
          error: (err) => {
            console.error(err);
            this.toastr.error('Failed to renew ad.', 'Error');
          }
        });
      }
    });
  }
}
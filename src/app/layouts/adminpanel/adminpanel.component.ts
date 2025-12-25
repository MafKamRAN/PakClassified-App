import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router'; 
import { ToastrService } from 'ngx-toastr';
import Swal from 'sweetalert2';
import { PageHeroComponent } from '../pagehero/pagehero.component';
import { ApiService } from '../../Services/apiservice/api.service';
import { AuthService } from '../../Services/authenticationservice/authservice.service';
import { User } from '../../models/userentities/userentities.models';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, PageHeroComponent, RouterLink], 
  templateUrl: './adminpanel.component.html'
})
export class AdminPanelComponent implements OnInit {
  
  // Services
  private apiService = inject(ApiService);
  private toastr = inject(ToastrService);
  public authService = inject(AuthService);

  // State
  users = signal<any[]>([]);
  isLoading = true;

  stats = signal({
    totalUsers: 0,
    totalAds: 0,
    totalCategories: 0,
    totalLocations: 0
  });

  ngOnInit() {
    this.loadAllUsers();
    this.loadExtraStats(); 
  }

  logout() {
    this.authService.logout();
  }

  loadAllUsers() {
    this.isLoading = true;
    this.apiService.getUsers().subscribe({
      next: (res: any) => {
        this.users.set(res);
        const userCount = res.length;
        const adCount = res.reduce((acc: number, user: any) => acc + this.getAdCount(user), 0);

        this.stats.update(s => ({ 
          ...s, 
          totalUsers: userCount, 
          totalAds: adCount 
        }));

        this.isLoading = false;
      },
      error: (err) => {
        this.toastr.error('Failed to load users', 'Server Error');
        this.isLoading = false;
      }
    });
  }

  loadExtraStats() {
    this.apiService.getCategories().subscribe({
      next: (cats) => {
        this.stats.update(s => ({ ...s, totalCategories: cats.length }));
      }
    });

    this.apiService.getAllCities().subscribe({
      next: (cities) => {
        this.stats.update(s => ({ ...s, totalLocations: cities.length }));
      }
    });
  }

  deleteUser(userId: number, userName: string) {
    Swal.fire({
      title: `Delete ${userName}?`,
      text: "This will remove the user and all their advertisements permanently!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete user'
    }).then((result) => {
      if (result.isConfirmed) {
        this.apiService.deleteUser(userId).subscribe({
          next: () => {
            this.users.update(values => values.filter(u => u.id !== userId));
            const currentUsers = this.stats().totalUsers;
            this.stats.update(s => ({ ...s, totalUsers: currentUsers - 1 }));
            this.toastr.success(`${userName} has been deleted.`, 'User Removed');
            Swal.fire('Deleted!', 'User has been removed.', 'success');
          },
          error: (err) => {
            this.toastr.error('Could not delete user.', 'Error');
          }
        });
      }
    });
  }

  getAdCount(user: User): number {
    return user.totalAdvertisementsPosted || 0;
  }
}
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../Services/authenticationservice/authservice.service';
import { PostAdComponent } from '../../layouts/post-advertisement/post-advertisement.component';

// 1. Import the libraries
import { ToastrService } from 'ngx-toastr';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, PostAdComponent, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent {
  
  auth = inject(AuthService);
  router = inject(Router);
  
  // 2. Inject ToastrService
  toastr = inject(ToastrService); 
  
  isUserMenuOpen = false;
  isPostAdVisible = false;

  // 🟢 SECURE POST AD LOGIC
  openPostAd() {
    const user = this.auth.currentUser();

    if (user) {
      // ✅ User is logged in -> Open Popup
      this.isPostAdVisible = true;
    } else {
      // ❌ User is NOT logged in -> Show SweetAlert instead of confirm()
      Swal.fire({
        title: 'Login Required',
        text: 'You must be logged in to post an ad.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#28a745', // Success green color
        cancelButtonColor: '#d33',
        confirmButtonText: 'Go to Login'
      }).then((result) => {
        if (result.isConfirmed) {
          this.router.navigate(['/login']);
        }
      });
    }
  }

  closePostAd() {
    this.isPostAdVisible = false;
  }

  toggleUserMenu() {
    this.isUserMenuOpen = !this.isUserMenuOpen;
  }
  
  // Example logout method using Toastr
  logout() {
    this.auth.logout(); // assuming you have a logout method
    this.toastr.info('You have been logged out.', 'Goodbye');
    this.router.navigate(['/home']);
  }
}
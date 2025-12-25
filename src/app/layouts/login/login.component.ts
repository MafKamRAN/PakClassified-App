import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../Services/authenticationservice/authservice.service';
import { LogInModel } from '../../models/Auth/auth.model';

// ✅ Import Libraries
import { ToastrService } from 'ngx-toastr';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html'
})
export class LoginComponent {
  authService = inject(AuthService);
  router = inject(Router);
  toastr = inject(ToastrService);

  credentials: LogInModel = { email: '', password: '' };
  isLoading = false;

  onLogin() {
    // 1. Start Loading Spinner
    this.isLoading = true;

    this.authService.login(this.credentials).subscribe({
      next: (response: any) => { 
        this.isLoading = false;
        
        // 2. Success Notification
        this.toastr.success('Welcome back!', 'Login Successful');

        // 3. Navigate based on Role
        // (Ensure isAdmin() is checking the correct claim - see Part 3 below)
        if (this.authService.isAdmin()) {
          this.router.navigate(['/adminpanel']);
        } else {
          this.router.navigate(['/userdashboard']);
        }
      },
      error: (err: any) => { 
        this.isLoading = false;
        
        // 4. Handle Errors nicely
        if (err.status === 401) {
          this.toastr.error('Invalid Email or Password', 'Login Failed');
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Server Error',
            text: err.error?.message || 'Something went wrong. Please try again later.',
            confirmButtonColor: '#d33'
          });
        }
      }
    });
  }
}
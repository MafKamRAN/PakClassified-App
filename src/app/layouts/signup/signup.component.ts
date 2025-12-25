import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../Services/authenticationservice/authservice.service';
import { ToastrService } from 'ngx-toastr';
import { SignUpModel } from '../../models/Auth/auth.model';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink], // Ensure FormsModule is here
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.css']
})
export class SignupComponent {

  authService = inject(AuthService);
  router = inject(Router);
  toastr = inject(ToastrService);

  roles = [
    { id: 1, name: 'Buyer' },
    { id: 2, name: 'Seller' },
  ];

  signupData: SignUpModel = {
    roleId: 1, 
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    contactNumber: '',
    dateOfBirth: '',
    securityQuestion: '',
    securityAnswer: ''
  };

  selectedFile: File | null = null;
  imagePreviewUrl: string | null = null;

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      
      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreviewUrl = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  onSubmit() {
    if (this.signupData.password !== this.signupData.confirmPassword) {
      this.toastr.error('Passwords do not match!', 'Error');
      return;
    }

    // Create FormData object for file upload
    const formData = new FormData();
    formData.append('RoleId', this.signupData.roleId.toString()); // ✅ Send RoleId
    formData.append('Name', this.signupData.name);
    formData.append('Email', this.signupData.email);
    formData.append('Password', this.signupData.password);
    formData.append('ConfirmPassword', this.signupData.confirmPassword);
    
    if (this.signupData.contactNumber) formData.append('ContactNumber', this.signupData.contactNumber);
    if (this.signupData.dateOfBirth) formData.append('DateOfBirth', this.signupData.dateOfBirth);
    if (this.signupData.securityQuestion) formData.append('SecurityQuestion', this.signupData.securityQuestion);
    if (this.signupData.securityAnswer) formData.append('SecurityAnswer', this.signupData.securityAnswer);

    if (this.selectedFile) {
      formData.append('ImageURL', this.selectedFile);
    }

    this.authService.signup(formData).subscribe({
  next: (res) => {
    this.toastr.success('Account created successfully!', 'Welcome');
    this.router.navigate(['/login']);
  },
  error: (err) => {
    console.error(err);
    const errorMessage = err.error?.message || err.error?.Message || 'Signup failed. Please try again.';
    
    this.toastr.error(errorMessage, 'Error');
  }
});

  }
  
}
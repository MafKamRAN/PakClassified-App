import { Injectable, inject, signal } from '@angular/core';
import { tap } from 'rxjs';
import { LogInModel } from '../../models/Auth/auth.model';
import { ApiService } from '../apiservice/api.service';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private api = inject(ApiService);
  private router = inject(Router);
  
  // Create a reactive state for the user
  currentUser = signal<any>(null);

  constructor() {
    // Persistent Login: Check local storage on startup
    const savedUser = localStorage.getItem('user_data');
    if (savedUser) {
      this.currentUser.set(JSON.parse(savedUser));
    }
  }

  login(credentials: LogInModel) {
    return this.api.login(credentials).pipe(
      tap((response: any) => {
        if (response && response.token) {
          localStorage.setItem('auth_token', response.token);
          localStorage.setItem('user_data', JSON.stringify(response.payload));
          this.currentUser.set(response.payload);
        }
      })
    );
  }

  signup(data: any) {
    return this.api.signup(data);
  }

  logout() {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_data');
    this.currentUser.set(null);
    this.router.navigate(['/login']); // Redirect to login on logout
  }

  // ✅ NEW: Reliable way to get the Role from the Token
  getRole(): string {
    const token = localStorage.getItem('auth_token');
    if (!token) return '';

    try {
      // Decode the JWT Token manually to find the role
      const payload = JSON.parse(atob(token.split('.')[1]));
      
      // Check both the standard 'role' name and the long .NET Identity name
      return payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || 
             payload['role'] || 
             '';
    } catch (e) {
      return '';
    }
  }

  // ✅ Updated isAdmin to use the reliable getRole method
  isAdmin(): boolean {
    return this.getRole() === 'Admin';
  }
}
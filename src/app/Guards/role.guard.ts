import { Injectable, inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr'; // Optional: for better alerts

@Injectable({
  providedIn: 'root',
})
export class RoleGuard implements CanActivate {
  private router = inject(Router);
  private toastr = inject(ToastrService); 

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const token = localStorage.getItem('auth_token');

    if (!token) {
      this.router.navigate(['/login']);
      return false;
    }

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      
      const userRole = payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || payload['role'];
      
      const allowedRoles = route.data['roles'] as Array<string>;

      if (allowedRoles && !allowedRoles.includes(userRole)) {
        
        this.toastr.error(`Access Denied. You do not have permission to view this page.`, 'Forbidden');
        
        if (userRole === 'Admin') {
            this.router.navigate(['/admin']); 
        } else {
            this.router.navigate(['/userdashboard']); 
        }
        
        return false;
      }

      return true;

    } catch (e) {
      // Token likely invalid/corrupt
      localStorage.removeItem('auth_token');
      this.router.navigate(['/login']);
      return false;
    }
  }
}
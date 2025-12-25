import { Routes } from '@angular/router';
import { HomeComponent } from './layouts/home/home.component';
import { PagenotfoundComponent } from './layouts/pagenotfound/pagenotfound.component';
import { AboutUsComponent } from './layouts/about-us/about-us.component';
import { ContactComponent } from './layouts/contact-us/contact-us.component';
import { UserDashboardComponent } from './layouts/userdashboard/userdashboard.component';
import { AdminPanelComponent } from './layouts/adminpanel/adminpanel.component';
import { LoginComponent } from './layouts/login/login.component';
import { SignupComponent } from './layouts/signup/signup.component';
import { ListingsComponent } from './layouts/listing/listing.component';
import { AdDetailsComponent } from './layouts/ad-details/ad-details.component';
import { RoleGuard } from './Guards/role.guard';
import { ManageDataComponent } from './layouts/managedata/managedata.component';

export const routes: Routes = [
    { 
        path: '',
        component: HomeComponent
    },
    {
        path: 'about',
        component: AboutUsComponent
    }, 
    {
        path: 'contact',
        component: ContactComponent
    },
    {
        path: 'userdashboard',
        component: UserDashboardComponent,
        canActivate: [RoleGuard],
        data: { roles: ['Buyer', 'Seller'] } 
    },
    {
        path: 'admin',
        component: AdminPanelComponent,
        canActivate: [RoleGuard],
        data: { roles: ['Admin'] }
    },
    {
        path: 'adminpanel',
        component: AdminPanelComponent,
        canActivate: [RoleGuard],
        data: { roles: ['Admin'] }
    },
    {
        path: 'managedata',
        component: ManageDataComponent,
        canActivate: [RoleGuard],
        data: {roles: ['Admin']}
    },
    {
        path: 'login',
        component: LoginComponent
    },
    {
        path: 'signup',
        component: SignupComponent
    },
    {
        path: 'listing',
        component: ListingsComponent
    },
    {
        path: 'ad-details/:id',
        component: AdDetailsComponent
    },
    {
        path: "**",  
        component: PagenotfoundComponent
    }
];
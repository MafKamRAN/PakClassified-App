import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminDashboardComponent {
  
  // 1. Stats Data
  stats = [
    { title: 'Total Users', value: 1250, icon: 'bi-people-fill', color: 'primary' },
    { title: 'Active Ads', value: 843, icon: 'bi-car-front-fill', color: 'success' },
    { title: 'Pending Approval', value: 12, icon: 'bi-hourglass-split', color: 'warning' }, // Ads waiting for you
    { title: 'New Queries', value: 5, icon: 'bi-envelope-fill', color: 'danger' }, // From Contact page
  ];

  // 2. Recent Complaints / Queries (From Contact Form)
  recentQueries = [
    { id: 1, name: 'Ali Khan', subject: 'Login Issue', message: 'I cannot reset my password...', date: '2 mins ago', status: 'New' },
    { id: 2, name: 'Sara Ahmed', subject: 'Ad Removal', message: 'Please remove my sold car ad...', date: '1 hour ago', status: 'Read' },
    { id: 3, name: 'John Doe', subject: 'Payment Feature', message: 'How do I feature my ad?', date: 'Yesterday', status: 'Replied' },
  ];

  // 3. Recent Registered Users
  recentUsers = [
    { name: 'Bilal Tech', role: 'Developer', joinDate: 'Today' },
    { name: 'Car Dealer LHR', role: 'Seller', joinDate: 'Today' },
    { name: 'Usman User', role: 'Buyer', joinDate: 'Yesterday' }
  ];

  // Actions
  markAsRead(id: number) {
    // Logic to update status
    alert(`Query #${id} marked as read.`);
  }

  deleteQuery(id: number) {
    this.recentQueries = this.recentQueries.filter(q => q.id !== id);
  }
}
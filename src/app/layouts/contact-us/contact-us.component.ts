import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'; 
import { PageHeroComponent } from '../pagehero/pagehero.component';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeroComponent], 
   templateUrl: './contact-us.component.html',
  styleUrl: './contact-us.component.css'
})
export class ContactComponent {
  // Form Variables
  contactForm = {
    name: '',
    email: '',
    subject: '',
    message: ''
  };

  submitForm() {
    // Logic to send data to backend will go here
    console.log('Form Submitted', this.contactForm);
    alert('Thank you! Your message has been sent.');
  }
}

 
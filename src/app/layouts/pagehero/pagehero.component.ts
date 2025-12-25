import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-pagehero',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './pagehero.component.html',
  // No styleUrl needed since we used inline styles to match the carousel exactly
})
export class PageHeroComponent {
  @Input() title: string = '';
  @Input() paragraph: string = '';
  @Input() backgroundImage: string = '';
  
  // 🟢 Primary Button Config
  @Input() primaryBtnText: string = 'Search Now';
  @Input() primaryBtnLink: string = '/listing'; 
  @Input() primaryBtnFragment: string = ''; 

  // 🟢 Secondary Button Config
  @Input() showSecondaryBtn: boolean = true; 
  @Input() secondaryBtnText: string = 'Post Advertisement';
  @Input() secondaryBtnLink: string = ''; 
  
  @Output() secondaryAction = new EventEmitter<void>();

  onSecondaryClick() {
    if (!this.secondaryBtnLink) {
      this.secondaryAction.emit(); 
    }
  }
}
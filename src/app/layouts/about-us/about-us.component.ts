import { Component } from '@angular/core';
import { PageHeroComponent } from '../pagehero/pagehero.component';

@Component({
  selector: 'app-about-us',
  standalone: true,
  imports: [PageHeroComponent],
  templateUrl: './about-us.component.html',
  styleUrl: './about-us.component.css'
})
export class AboutUsComponent {

}

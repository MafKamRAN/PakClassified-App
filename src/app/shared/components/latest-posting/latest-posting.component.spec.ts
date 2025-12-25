import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LatestPostingComponent } from './latest-posting.component';

describe('LatestPostingComponent', () => {
  let component: LatestPostingComponent;
  let fixture: ComponentFixture<LatestPostingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LatestPostingComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LatestPostingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

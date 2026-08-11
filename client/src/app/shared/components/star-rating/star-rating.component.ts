import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-star-rating',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="star-rating">
      <i *ngFor="let star of stars" class="fa-star" [class.fa-solid]="star <= Math.floor(rating)" [class.fa-regular]="star > Math.floor(rating)" [class.active]="star <= Math.floor(rating)"></i>
      <span class="rating-number" *ngIf="showNumber">{{ rating | number:'1.1-1' }}</span>
    </div>
  `,
  styles: [`
    .star-rating {
      display: inline-flex;
      align-items: center;
      gap: 0.2rem;
      color: #cbd5e1;
    }

    .star-rating i.active {
      color: #f59e0b;
    }

    .rating-number {
      font-size: 0.85rem;
      font-weight: 700;
      color: var(--text-main);
      margin-left: 0.3rem;
    }
  `]
})
export class StarRatingComponent {
  @Input() rating: number = 5.0;
  @Input() showNumber: boolean = true;
  stars = [1, 2, 3, 4, 5];
  Math = Math;
}

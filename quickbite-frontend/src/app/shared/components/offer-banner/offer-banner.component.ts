import {
  Component,
  EventEmitter,
  Input,
  Output
} from '@angular/core';

@Component({
  selector: 'app-offer-banner',
  standalone: true,
  imports: [],
  templateUrl: './offer-banner.component.html',
  styleUrl: './offer-banner.component.css'
})
export class OfferBannerComponent {

  @Input()
  eyebrow = 'QuickBite offers';

  @Input()
  title = 'Good food, better value.';

  @Input()
  description =
    'Discover offers from restaurants around you and make your next order count.';

  @Input()
  actionText = 'Explore restaurants';

  @Input()
  imageUrl = '/assets/images/offers/offer-food-01.jpg.jpg';

  @Output()
  action = new EventEmitter<void>();

  onAction(): void {
    this.action.emit();
  }
}
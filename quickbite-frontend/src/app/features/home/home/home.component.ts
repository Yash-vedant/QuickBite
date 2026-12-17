import { AuthService } from '../../../core/services/auth.service';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CategoryListComponent } from '../category-list/category-list.component';
import { FeaturedRestaurantsComponent } from '../featured-restaurants/featured-restaurants.component';
import { OffersSectionComponent } from '../offers-section/offers-section.component';
import { WhyQuickbiteComponent } from '../why-quickbite/why-quickbite.component';
import { FooterComponent } from '../../../shared/components/footer/footer.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    RouterLink,
    CategoryListComponent,
    FeaturedRestaurantsComponent,
    OffersSectionComponent,
    WhyQuickbiteComponent,
    FooterComponent
],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {

  readonly auth = inject(AuthService);
  readonly heroImage =
    '/assets/images/hero/hero-food-01.jpg.jpg';

  readonly heroFoodImage =
    '/assets/images/hero/hero-food-02.jpg.jpg';

  readonly floatingFoodImage =
    '/assets/images/food/butter-chicken.jpg.jpg';
}
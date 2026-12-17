import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

interface FoodCategory {
  name: string;
  description: string;
  image: string;
}

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './category-list.component.html',
  styleUrl: './category-list.component.css'
})
export class CategoryListComponent {

  readonly categories: FoodCategory[] = [
    {
      name: 'Biryani',
      description: 'Rich, aromatic favourites',
      image: '/assets/images/categories/biryani.webp.jpg'
    },
    {
      name: 'Pizza',
      description: 'Cheesy, hot & fresh',
      image: '/assets/images/categories/pizza.webp.jpg'
    },
    {
      name: 'Burgers',
      description: 'Big bites, bold flavours',
      image: '/assets/images/categories/burger.webp.jpg'
    },
    {
      name: 'Chinese',
      description: 'Wok-tossed comfort food',
      image: '/assets/images/categories/chinese.webp.jpg'
    },
    {
      name: 'South Indian',
      description: 'Crispy, comforting classics',
      image: '/assets/images/categories/south-indian.webp.jpg'
    },
    {
      name: 'Desserts',
      description: 'Something sweet',
      image: '/assets/images/categories/desserts.webp.jpg'
    }
  ];

  trackCategory(
    _: number,
    category: FoodCategory
  ): string {
    return category.name;
  }
}
import { Component } from '@angular/core';

interface Benefit {
  number: string;
  title: string;
  description: string;
  icon: string;
}

@Component({
  selector: 'app-why-quickbite',
  standalone: true,
  templateUrl: './why-quickbite.component.html',
  styleUrl: './why-quickbite.component.css'
})
export class WhyQuickbiteComponent {

  readonly benefits: Benefit[] = [
    {
      number: '01',
      title: 'Curated choices',
      description: 'Find restaurants and dishes worth ordering instead of endless scrolling.',
      icon: '✦'
    },
    {
      number: '02',
      title: 'Real-time updates',
      description: 'Follow your order from confirmation to preparation and delivery.',
      icon: '↗'
    },
    {
      number: '03',
      title: 'Simple checkout',
      description: 'A clean ordering experience with secure authentication and easy payments.',
      icon: '✓'
    },
    {
      number: '04',
      title: 'Built around you',
      description: 'Save favourites, discover recommendations and keep your orders organised.',
      icon: '♡'
    }
  ];
}
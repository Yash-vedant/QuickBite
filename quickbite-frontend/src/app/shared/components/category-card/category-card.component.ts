import {
  Component,
  EventEmitter,
  Input,
  Output
} from '@angular/core';

@Component({
  selector: 'app-category-card',
  standalone: true,
  imports: [],
  templateUrl: './category-card.component.html',
  styleUrl: './category-card.component.css'
})
export class CategoryCardComponent {

  @Input() name = '';

  @Input() imageUrl = '';

  @Input() icon = 'restaurant';

  @Input() itemCount?: number;

  @Input() active = false;

  @Output() selected = new EventEmitter<string>();

  select(): void {
    if (this.name) {
      this.selected.emit(this.name);
    }
  }
}
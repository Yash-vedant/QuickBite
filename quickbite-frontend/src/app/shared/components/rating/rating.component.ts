import {
  Component,
  EventEmitter,
  Input,
  Output
} from '@angular/core';

import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-rating',
  standalone: true,
  imports: [
    MatIconModule
  ],
  templateUrl: './rating.component.html',
  styleUrl: './rating.component.css'
})
export class RatingComponent {

  @Input()
  value = 0;

  @Input()
  max = 5;

  @Input()
  readonly = true;

  @Input()
  size: 'small' | 'medium' | 'large' = 'medium';

  @Output()
  valueChange = new EventEmitter<number>();

  get stars(): number[] {
    return Array.from(
      { length: this.max },
      (_, index) => index + 1
    );
  }

  isFilled(star: number): boolean {
    return star <= Math.round(this.value);
  }

  setRating(star: number): void {
    if (this.readonly) {
      return;
    }

    this.value = star;
    this.valueChange.emit(star);
  }

  get iconSizeClass(): string {
    switch (this.size) {
      case 'small':
        return '!h-4 !w-4 !text-[16px]';

      case 'large':
        return '!h-7 !w-7 !text-[28px]';

      default:
        return '!h-5 !w-5 !text-[20px]';
    }
  }
}
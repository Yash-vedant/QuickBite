import {
  Component,
  EventEmitter,
  Input,
  Output
} from '@angular/core';

import {
  FormsModule
} from '@angular/forms';

import {
  MatIconModule
} from '@angular/material/icon';

@Component({
  selector: 'app-search-bar',
  standalone: true,
  imports: [
    FormsModule,
    MatIconModule
  ],
  templateUrl:
    './search-bar.component.html',
  styleUrl:
    './search-bar.component.css'
})
export class SearchBarComponent {

  @Input()
  placeholder =
    'Search restaurants or dishes';

  @Input()
  value = '';

  @Input()
  disabled = false;

  @Input()
  compact = false;

  @Output()
  valueChange =
    new EventEmitter<string>();

  @Output()
  search =
    new EventEmitter<string>();

  @Output()
  cleared =
    new EventEmitter<void>();

  onInput(value: string): void {

    this.value = value;

    this.valueChange.emit(
      value
    );
  }

  submit(): void {

    const query =
      this.value.trim();

    this.search.emit(
      query
    );
  }

  clear(): void {

    this.value = '';

    this.valueChange.emit('');

    this.cleared.emit();

    this.search.emit('');
  }

  onKeydown(
    event: KeyboardEvent
  ): void {

    if (event.key === 'Enter') {
      event.preventDefault();
      this.submit();
    }

    if (
      event.key === 'Escape' &&
      this.value
    ) {
      this.clear();
    }
  }
}
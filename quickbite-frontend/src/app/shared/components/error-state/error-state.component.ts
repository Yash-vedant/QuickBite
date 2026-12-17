import {
  Component,
  EventEmitter,
  Input,
  Output
} from '@angular/core';

@Component({
  selector: 'app-error-state',
  standalone: true,
  imports: [],
  templateUrl: './error-state.component.html',
  styleUrl: './error-state.component.css'
})
export class ErrorStateComponent {

  @Input() title = 'Something went wrong';

  @Input() message =
    'We could not load this information. Please try again.';

  @Input() actionText = 'Try again';

  @Input() compact = false;

  @Output() retry =
    new EventEmitter<void>();

  onRetry(): void {
    this.retry.emit();
  }
}
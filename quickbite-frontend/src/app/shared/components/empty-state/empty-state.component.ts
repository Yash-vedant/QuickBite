import {
  Component,
  EventEmitter,
  Input,
  Output
} from '@angular/core';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [],
  templateUrl: './empty-state.component.html',
  styleUrl: './empty-state.component.css'
})
export class EmptyStateComponent {

  @Input() icon = 'inbox';

  @Input() title = 'Nothing here yet';

  @Input() message =
    'There is nothing to display at the moment.';

  @Input() actionText = '';

  @Output() action =
    new EventEmitter<void>();

  onAction(): void {
    this.action.emit();
  }
}
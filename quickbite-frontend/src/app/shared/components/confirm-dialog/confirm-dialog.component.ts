import {
  Component,
  EventEmitter,
  Input,
  Output
} from '@angular/core';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [],
  templateUrl: './confirm-dialog.component.html',
  styleUrl: './confirm-dialog.component.css'
})
export class ConfirmDialogComponent {

  @Input() title = 'Are you sure?';

  @Input() message =
    'This action cannot be undone.';

  @Input() confirmText = 'Confirm';

  @Input() cancelText = 'Cancel';

  @Input() loading = false;

  @Input() destructive = false;

  @Output() confirmed =
    new EventEmitter<void>();

  @Output() cancelled =
    new EventEmitter<void>();

  confirm(): void {
    if (this.loading) {
      return;
    }

    this.confirmed.emit();
  }

  cancel(): void {
    if (this.loading) {
      return;
    }

    this.cancelled.emit();
  }
}
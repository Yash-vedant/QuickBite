import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../../core/services/user.service';
import { User } from '../../../core/models/user.model';

@Component({standalone: true, imports: [FormsModule], templateUrl: './profile.component.html'})
export class ProfileComponent {
  private service = inject(UserService);
  user?: User;
  message = '';
  constructor() {
    this.service.getCurrentUser().subscribe({
      next: user => this.user = user,
      error: () => this.message = 'Could not load your profile.'
    });
  }
  save() {
    if (!this.user) return;
    const {firstName, lastName, phone} = this.user;
    this.service.updateCurrentUser({firstName, lastName, phone}).subscribe({
      next: user => { this.user = user; this.message = 'Profile saved.'; },
      error: () => this.message = 'Check your name and phone number. Each account needs a unique number.'
    });
  }
}

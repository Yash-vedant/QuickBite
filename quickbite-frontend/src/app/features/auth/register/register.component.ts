import { Component, inject } from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  Router,
  RouterLink
} from '@angular/router';

import {
  MatIconModule
} from '@angular/material/icon';

import {
  MatProgressSpinnerModule
} from '@angular/material/progress-spinner';

import {
  MatSnackBar,
  MatSnackBarModule
} from '@angular/material/snack-bar';

import {
  AuthService
} from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent {

  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  isLoading = false;
  hidePassword = true;
  hideConfirmPassword = true;

  readonly currentYear =
    new Date().getFullYear();

  readonly registerForm =
    this.fb.nonNullable.group({

      firstName: [
        '',
        [
          Validators.required,
          Validators.minLength(2),
          Validators.maxLength(50)
        ]
      ],

      lastName: [
        '',
        [
          Validators.required,
          Validators.minLength(2),
          Validators.maxLength(50)
        ]
      ],

      email: [
        '',
        [
          Validators.required,
          Validators.email
        ]
      ],

      phone: [
        '',
        [
          Validators.required,
          Validators.pattern(/^[6-9]\d{9}$/)
        ]
      ],

      password: [
        '',
        [
          Validators.required,
          Validators.minLength(8)
        ]
      ],

      confirmPassword: [
        '',
        [
          Validators.required
        ]
      ]
    });


  get firstName() {
    return this.registerForm.controls.firstName;
  }

  get lastName() {
    return this.registerForm.controls.lastName;
  }

  get email() {
    return this.registerForm.controls.email;
  }

  get phone() {
    return this.registerForm.controls.phone;
  }

  get password() {
    return this.registerForm.controls.password;
  }

  get confirmPassword() {
    return this.registerForm.controls.confirmPassword;
  }


  passwordsMatch(): boolean {

    return (
      this.password.value ===
      this.confirmPassword.value
    );
  }


  submit(): void {

    this.registerForm.markAllAsTouched();

    if (
      this.registerForm.invalid ||
      !this.passwordsMatch()
    ) {
      return;
    }

    this.isLoading = true;

    const {
      firstName,
      lastName,
      email,
      phone,
      password
    } = this.registerForm.getRawValue();

    this.authService
      .register({
        firstName,
        lastName,
        email,
        phone,
        password,
        role: 'CUSTOMER'
      })
      .subscribe({

        next: () => {

          this.isLoading = false;

          this.snackBar.open(
            'Account created successfully!',
            'Close',
            {
              duration: 3000,
              horizontalPosition: 'right',
              verticalPosition: 'top'
            }
          );

          this.router.navigate([
            '/customer'
          ]);
        },

        error: (error) => {

          this.isLoading = false;

          const message =
            error?.error?.message ||
            'Unable to create your account. Please try again.';

          this.snackBar.open(
            message,
            'Close',
            {
              duration: 4000,
              horizontalPosition: 'right',
              verticalPosition: 'top'
            }
          );
        }
      });
  }
}
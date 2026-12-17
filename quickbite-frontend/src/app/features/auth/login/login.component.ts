import {
  Component,
  OnInit,
  inject
} from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  Router,
  RouterLink
} from '@angular/router';

import { MatIconModule } from '@angular/material/icon';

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
  selector: 'app-login',
  standalone: true,

  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],

  templateUrl:
    './login.component.html',

  styleUrl:
    './login.component.css'
})
export class LoginComponent
  implements OnInit {

  private readonly fb =
    inject(FormBuilder);

  private readonly authService =
    inject(AuthService);

  private readonly router =
    inject(Router);

  private readonly snackBar =
    inject(MatSnackBar);


  readonly currentYear =
    new Date().getFullYear();


  isLoading = false;

  hidePassword = true;


  readonly loginForm =
    this.fb.nonNullable.group({

      email: [
        '',
        [
          Validators.required,
          Validators.email
        ]
      ],

      password: [
        '',
        [
          Validators.required,
          Validators.minLength(6)
        ]
      ]
    });


  ngOnInit(): void {

    

    if (
      this.authService.isLoggedIn()
    ) {

      this.router.navigateByUrl(this.authService.dashboard());

      return;
    }
  }


  get email() {

    return this.loginForm.controls.email;
  }


  get password() {

    return this.loginForm.controls.password;
  }


  submit(): void {

    if (
      this.loginForm.invalid
    ) {

      this.loginForm.markAllAsTouched();

      return;
    }


    this.isLoading = true;


    const credentials =
      this.loginForm.getRawValue();


    this.authService
      .login(credentials)
      .subscribe({

        next: () => {

          this.isLoading = false;


          this.snackBar.open(
            'Welcome back to QuickBite!',
            'Close',
            {
              duration: 3000,
              horizontalPosition: 'right',
              verticalPosition: 'top'
            }
          );


          

          this.router.navigateByUrl(this.authService.dashboard());
        },


        error: error => {

          this.isLoading = false;


          console.error(
            'QuickBite login error:',
            error
          );


          const message =
            this.getLoginErrorMessage(
              error
            );


          this.snackBar.open(
            message,
            'Close',
            {
              duration: 6000,
              horizontalPosition: 'right',
              verticalPosition: 'top'
            }
          );
        }
      });
  }


  private getLoginErrorMessage(
    error: any
  ): string {

    if (
      error?.error?.message
    ) {

      return error.error.message;
    }


    if (
      error?.error?.error
    ) {

      return error.error.error;
    }


    if (
      error?.status === 401
    ) {

      return 'Invalid email or password.';
    }


    if (
      error?.status === 403
    ) {

      return 'Your account is not allowed to login.';
    }


    if (
      error?.status === 0
    ) {

      return 'Cannot connect to QuickBite backend. Make sure the backend is running on port 8080.';
    }


    if (
      error?.status >= 500
    ) {

      return 'QuickBite backend returned a server error. Check the backend logs.';
    }


    return 'Unable to sign in. Please check your email and password.';
  }
}
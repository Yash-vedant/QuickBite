import {
  Injectable,
  inject
} from '@angular/core';

import {
  Observable, map,
  tap
} from 'rxjs';

import {
  ApiService
} from './api.service';

import {
  UpdateUserRequest,
  User
} from '../models/user.model';

import {
  AuthService
} from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private readonly api =
    inject(ApiService);

  private readonly authService =
    inject(AuthService);


  getCurrentUser(): Observable<User> {

    return this.api
      .get<User & {userId:string}>('/users/me')
      .pipe(
        map(user => ({...user, id:user.userId})),
        tap(user => {

          this.authService.setUser(
            user
          );

        })
      );
  }


  updateCurrentUser(
    request: UpdateUserRequest
  ): Observable<User> {

    return this.api
      .put<User & {userId:string}>(
        '/users/me',
        request
      )
      .pipe(
        map(user => ({...user, id:user.userId})),
        tap(user => {

          this.authService.setUser(
            user
          );

        })
      );
  }
}
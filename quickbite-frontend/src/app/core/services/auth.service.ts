import {
  Injectable,
  inject
} from '@angular/core';

import {
  Observable,
  tap
} from 'rxjs';

import {
  ApiService
} from './api.service';

import {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  User,
  UserRole
} from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly api = inject(ApiService);

  private readonly tokenKey =
    'quickbite_token';

  private readonly userKey =
    'quickbite_user';


  login(
    request: LoginRequest
  ): Observable<AuthResponse> {

    return this.api
      .post<AuthResponse>(
        '/auth/login',
        request
      )
      .pipe(
        tap(response => {
          this.storeAuthentication(response);
        })
      );
  }


  register(
    request: RegisterRequest
  ): Observable<AuthResponse> {

    return this.api
      .post<AuthResponse>(
        '/auth/register',
        request
      )
      .pipe(
        tap(response => {
          this.storeAuthentication(response);
        })
      );
  }


  logout(): void {

    localStorage.removeItem(
      this.tokenKey
    );

    localStorage.removeItem(
      this.userKey
    );
  }


  getToken(): string | null {

    return localStorage.getItem(
      this.tokenKey
    );
  }


  getUser(): User | null {

    const storedUser =
      localStorage.getItem(
        this.userKey
      );

    if (!storedUser) {
      return null;
    }

    try {

      return JSON.parse(
        storedUser
      ) as User;

    } catch {

      localStorage.removeItem(
        this.userKey
      );

      return null;
    }
  }


  setUser(
    user: User
  ): void {

    localStorage.setItem(
      this.userKey,
      JSON.stringify(user)
    );
  }


  dashboard(): string {
    switch (this.getRole()) {
      case 'ADMIN': return '/admin';
      case 'DELIVERY_PARTNER': return '/delivery';
      case 'RESTAURANT_OWNER': return '/restaurant';
      default: return '/restaurants';
    }
  }

  isLoggedIn(): boolean {

    const token =
      this.getToken();

    if (!token) {
      return false;
    }

    try {
      if (JSON.parse(this.decodeBase64Url(token.split('.')[1])).exp * 1000 > Date.now()) return true;
    } catch { /* Discard malformed tokens. */ }
    this.logout();
    return false;
  }

  getRole(): UserRole | null {

    const user =
      this.getUser();

    if (user?.role) {
      return user.role;
    }

    return this.getRoleFromToken();
  }


  hasRole(
    allowedRoles: UserRole[]
  ): boolean {

    const role =
      this.getRole();

    return (
      role !== null &&
      allowedRoles.includes(role)
    );
  }


  refreshStoredUser(
    user: User
  ): void {

    this.setUser(user);
  }


  private storeAuthentication(
    response: AuthResponse
  ): void {

    if (
      !response ||
      !response.token
    ) {
      return;
    }

    localStorage.setItem(
      this.tokenKey,
      response.token
    );

    const user: User = {

      id: response.userId,

      firstName:
        response.firstName ?? '',

      lastName:
        response.lastName ?? '',

      email:
        response.email ?? '',

      phone: '',

      role:
        response.role,

      status: 'ACTIVE'
    };

    this.setUser(user);
  }


  private getRoleFromToken():
    UserRole | null {

    const token =
      this.getToken();

    if (!token) {
      return null;
    }

    const tokenUser =
      this.extractUserFromToken(
        token
      );

    return tokenUser?.role ?? null;
  }


  private extractUserFromToken(
    token: string
  ): User | null {

    try {

      const parts =
        token.split('.');

      if (
        parts.length !== 3
      ) {
        return null;
      }

      const payload =
        JSON.parse(
          this.decodeBase64Url(
            parts[1]
          )
        );

      if (!payload.role) {
        return null;
      }

      return {

        id:
          payload.userId ??
          payload.id ??
          '',

        firstName:
          payload.firstName ??
          '',

        lastName:
          payload.lastName ??
          '',

        email:
          payload.sub ??
          payload.email ??
          '',

        phone:
          payload.phone ??
          '',

        role:
          payload.role as UserRole,

        status:
          payload.status ??
          'ACTIVE'
      };

    } catch {

      return null;
    }
  }


  private decodeBase64Url(
    value: string
  ): string {

    const base64 =
      value
        .replace(/-/g, '+')
        .replace(/_/g, '/');

    const padded =
      base64.padEnd(
        base64.length +
        (4 - base64.length % 4) % 4,
        '='
      );

    return atob(padded);
  }
}
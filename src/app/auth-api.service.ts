import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';

export interface UserResponse {
  id: number;
  email: string;
}

export interface LoginResponse extends UserResponse {
  accessToken: string;
  tokenType: string;
  expiresInSeconds: number;
}

export interface CurrentUserResponse extends UserResponse {}

interface Credentials {
  email: string;
  password: string;
}

@Injectable({ providedIn: 'root' })
export class AuthApiService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = '/api';
  private readonly tokenKey = 'backend_course_access_token';

  register(credentials: Credentials): Observable<UserResponse> {
    return this.http.post<UserResponse>(`${this.apiUrl}/users`, credentials);
  }

  login(credentials: Credentials): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`, credentials).pipe(
      tap((response) => sessionStorage.setItem(this.tokenKey, response.accessToken)),
    );
  }

  currentUser(): Observable<CurrentUserResponse> {
    const token = sessionStorage.getItem(this.tokenKey);
    const headers = new HttpHeaders({ Authorization: `Bearer ${token ?? ''}` });
    return this.http.get<CurrentUserResponse>(`${this.apiUrl}/auth/me`, { headers });
  }

  hasToken(): boolean {
    return sessionStorage.getItem(this.tokenKey) !== null;
  }

  logout(): void {
    sessionStorage.removeItem(this.tokenKey);
  }
}

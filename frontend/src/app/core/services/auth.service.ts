import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { User, AuthResponse } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly TOKEN_KEY = 'smartwall_token';
  private readonly USER_KEY = 'smartwall_user';

  private http = inject(HttpClient);
  private router = inject(Router);

  currentUser = signal<User | null>(this.getStoredUser());
  token = signal<string | null>(this.readValidatedToken());
  sessionMessage = signal<string | null>(null);

  constructor() {
    // Clean up any stale/expired/malformed token left in storage on app startup
    if (!this.token() && localStorage.getItem(this.TOKEN_KEY)) {
      localStorage.removeItem(this.TOKEN_KEY);
      localStorage.removeItem(this.USER_KEY);
      this.currentUser.set(null);
    }
  }

  private sanitizeToken(raw: string | null): string | null {
    if (!raw) return null;
    let cleaned = raw.trim().replace(/^["']|["']$/g, '').trim();
    if (cleaned.toLowerCase().startsWith('bearer ')) {
      cleaned = cleaned.slice(7).trim();
    }
    if (!cleaned || cleaned === 'undefined' || cleaned === 'null') {
      return null;
    }
    // JWT must have 3 dot-separated parts
    if (cleaned.split('.').length !== 3) {
      return null;
    }
    return cleaned;
  }

  private isTokenExpired(token: string): boolean {
    try {
      const payloadSegment = token.split('.')[1];
      const base64 = payloadSegment.replace(/-/g, '+').replace(/_/g, '/');
      const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
      const payload = JSON.parse(atob(padded));
      if (typeof payload.exp === 'number') {
        return payload.exp * 1000 <= Date.now();
      }
      return false;
    } catch {
      return true;
    }
  }

  private readValidatedToken(): string | null {
    const cleaned = this.sanitizeToken(localStorage.getItem(this.TOKEN_KEY));
    if (!cleaned || this.isTokenExpired(cleaned)) {
      return null;
    }
    return cleaned;
  }

  getToken(): string | null {
    return this.readValidatedToken();
  }

  setSessionMessage(message: string | null): void {
    this.sessionMessage.set(message);
  }

  handleSessionExpired(message: string = 'Your session has expired. Please log in again.', returnUrl?: string): void {
    this.logout();
    this.sessionMessage.set(message);
    const targetReturnUrl = returnUrl && !returnUrl.startsWith('/login') ? returnUrl : undefined;
    if (!this.router.url.startsWith('/login')) {
      this.router.navigate(['/login'], {
        queryParams: targetReturnUrl ? { returnUrl: targetReturnUrl } : undefined
      });
    }
  }

  private getStoredUser(): User | null {
    const raw = localStorage.getItem(this.USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  register(data: { name: string; email: string; password: string; role?: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>('/api/auth/register', data).pipe(
      tap((res) => {
        if (res.success && res.token) {
          this.setSession(res.token, res.user);
        }
      })
    );
  }

  login(credentials: { email: string; password: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>('/api/auth/login', credentials).pipe(
      tap((res) => {
        if (res.success && res.token) {
          this.setSession(res.token, res.user);
        }
      })
    );
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    this.token.set(null);
    this.currentUser.set(null);
  }

  setSession(token: string, user: User): void {
    const cleanToken = this.sanitizeToken(token);
    if (!cleanToken) {
      this.logout();
      return;
    }
    localStorage.setItem(this.TOKEN_KEY, cleanToken);
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
    this.token.set(cleanToken);
    this.currentUser.set(user);
    this.sessionMessage.set(null);
  }

  isAuthenticated(): boolean {
    if (!this.token()) {
      return false;
    }
    return !!this.getToken();
  }

  isAdmin(): boolean {
    const user = this.currentUser();
    return user ? user.role === 'Admin' : false;
  }

  getProfile(): Observable<{ success: boolean; user: User }> {
    return this.http.get<{ success: boolean; user: User }>('/api/auth/me').pipe(
      tap((res) => {
        if (res.success && res.user) {
          this.currentUser.set(res.user);
          localStorage.setItem(this.USER_KEY, JSON.stringify(res.user));
        }
      })
    );
  }

  toggleFavouriteColor(color: { colorId?: string; name: string; hex: string; finish?: string }): Observable<any> {
    return this.http.post('/api/auth/favourites/colors', color).pipe(
      tap((res: any) => {
        if (res.success && res.favouriteColors) {
          const user = this.currentUser();
          if (user) {
            const updated = { ...user, favouriteColors: res.favouriteColors };
            this.currentUser.set(updated);
            localStorage.setItem(this.USER_KEY, JSON.stringify(updated));
          }
        }
      })
    );
  }

  toggleFavouritePattern(pattern: { patternId?: string; name: string; imageUrl: string }): Observable<any> {
    return this.http.post('/api/auth/favourites/patterns', pattern).pipe(
      tap((res: any) => {
        if (res.success && res.favouritePatterns) {
          const user = this.currentUser();
          if (user) {
            const updated = { ...user, favouritePatterns: res.favouritePatterns };
            this.currentUser.set(updated);
            localStorage.setItem(this.USER_KEY, JSON.stringify(updated));
          }
        }
      })
    );
  }
}

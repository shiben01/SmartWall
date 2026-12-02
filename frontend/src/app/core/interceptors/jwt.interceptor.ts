import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const token = authService.getToken();

  let url = req.url;
  const isApiRequest =
    url.startsWith('/api') ||
    url.startsWith('/uploads') ||
    url.startsWith('http://localhost:5000');

  // When running Angular dev server (port 4200), forward relative API/upload calls to backend port 5000
  const isAngularDevServer = typeof window !== 'undefined' && window.location.port === '4200';
  if (isAngularDevServer && (url.startsWith('/api') || url.startsWith('/uploads'))) {
    url = `http://localhost:5000${url}`;
  }

  const requestToSend =
    token && isApiRequest
      ? req.clone({
          url,
          setHeaders: {
            Authorization: `Bearer ${token}`
          }
        })
      : url !== req.url
        ? req.clone({ url })
        : req;

  return next(requestToSend).pipe(
    catchError((error: HttpErrorResponse) => {
      const isAuthEndpoint = url.includes('/api/auth/login') || url.includes('/api/auth/register');
      if (error.status === 401 && isApiRequest && !isAuthEndpoint) {
        const message =
          error.error?.message || 'Your session has expired. Please log in again.';
        authService.handleSessionExpired(message, router.url);
      }
      return throwError(() => error);
    })
  );
};

import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const user = auth.currentUser();

  if (user?.token) {
    req = req.clone({
      setHeaders: { Authorization: `Bearer ${user.token}` }
    });
  }

  return next(req).pipe(
    catchError((err) => {
      if (err.status === 401) {
        auth.logout();
        router.navigate(['/login']);
      }

      let msg = 'Something went wrong. Please try again.';
      if (err.status === 0) {
        msg = 'Cannot reach server. Make sure the API Gateway is running.';
      } else if (err.status === 429) {
        err.friendlyMessage = err.error?.message || 'Too many requests. Please wait a minute and try again.';
      } else if (err.status === 403) {
        msg = 'Access denied: You do not have permission for this action.';
      } else if (err.error?.message) {
        msg = err.error.message;
      } else if (err.error?.errors) {
        const firstField = Object.keys(err.error.errors)[0];
        msg = err.error.errors[firstField][0];
      }

      err.friendlyMessage = msg;
      return throwError(() => err);
    })
  );
};

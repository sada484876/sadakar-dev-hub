import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const user = authService.getUser();
  const token = user ? user.token : null;
  if (token) {
    req = req.clone({
      setHeaders: {
        'x-access-token': token
      }
    });
  }
  return next(req);
};

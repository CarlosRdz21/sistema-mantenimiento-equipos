import { HttpInterceptorFn } from '@angular/common/http';

// Agrega el JWT a todas las llamadas hacia la API.
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = sessionStorage.getItem('token_mantenimiento');
  if (!token) return next(req);

  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};

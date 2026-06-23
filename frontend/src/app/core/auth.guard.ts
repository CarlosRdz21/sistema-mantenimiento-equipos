import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

// Evita entrar a modulos privados sin sesion activa.
export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  if (localStorage.getItem('token_mantenimiento')) {
    return true;
  }
  return router.createUrlTree(['/login']);
};


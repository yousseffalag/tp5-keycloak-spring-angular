import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { KeycloakService } from 'keycloak-angular';
import { from, switchMap } from 'rxjs';

export const inventory = 'http://localhost:8087/api';
export const orders = 'http://localhost:8088/api';

export function initializeAuth(auth: KeycloakService) {
  return () => auth.init({
    config: { url: 'http://localhost:8080', realm: 'bdcc-realm', clientId: 'ecom-angular' },
    initOptions: {
      onLoad: 'check-sso',
      pkceMethod: 'S256',
      silentCheckSsoRedirectUri: location.origin + '/silent-check-sso.html'
    },
    enableBearerInterceptor: false
  });
}

export const roleGuard: CanActivateFn = async (route, state) => {
  const auth = inject(KeycloakService);
  const router = inject(Router);
  if (!auth.isLoggedIn()) {
    await auth.login({ redirectUri: location.origin + state.url });
    return false;
  }
  return auth.getKeycloakInstance().hasRealmRole(route.data['role']) || router.parseUrl('/interdit');
};

export const bearer: HttpInterceptorFn = (request, next) => {
  const auth = inject(KeycloakService);
  if (![inventory, orders].some(base => request.url.startsWith(base + '/'))) return next(request);
  return from(auth.updateToken(30).then(() => auth.getToken())).pipe(
    switchMap(token => next(request.clone({ setHeaders: { Authorization: 'Bearer ' + token } })))
  );
};

import { APP_INITIALIZER, LOCALE_ID } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import fr from '@angular/common/locales/fr';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { KeycloakService } from 'keycloak-angular';
import { AppComponent, HomeComponent, ForbiddenComponent } from './app/shell';
import { bearer, initializeAuth, roleGuard } from './app/auth';
import { CustomersComponent, ProductsComponent, OrdersComponent, OrderDetailsComponent } from './app/pages';

registerLocaleData(fr);
bootstrapApplication(AppComponent, {
  providers: [
    KeycloakService,
    { provide: APP_INITIALIZER, useFactory: initializeAuth, deps: [KeycloakService], multi: true },
    { provide: LOCALE_ID, useValue: 'fr' },
    provideHttpClient(withInterceptors([bearer])),
    provideRouter([
      { path: '', component: HomeComponent },
      { path: 'products', component: ProductsComponent, canActivate: [roleGuard], data: { role: 'ADMIN' } },
      { path: 'customers', component: CustomersComponent, canActivate: [roleGuard], data: { role: 'USER' } },
      { path: 'orders', component: OrdersComponent, canActivate: [roleGuard], data: { role: 'USER' } },
      { path: 'order-details/:id', component: OrderDetailsComponent, canActivate: [roleGuard], data: { role: 'USER' } },
      { path: 'interdit', component: ForbiddenComponent },
      { path: '**', redirectTo: '' }
    ])
  ]
}).catch(() => {
  const root = document.querySelector('app-root');
  if (root) root.textContent = 'Connexion au service d’identité impossible. Vérifiez Keycloak puis rechargez la page.';
});

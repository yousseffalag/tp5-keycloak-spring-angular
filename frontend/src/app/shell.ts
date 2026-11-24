import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { KeycloakService } from 'keycloak-angular';

@Component({
  selector: 'app-root', standalone: true, imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header class="mast">
      <a class="brand" routerLink="/" aria-label="Comptoir, accueil"><b class="monogram">C</b> Comptoir<span>.</span></a>
      <div class="mast-right"><span class="identity">{{ username }}</span>
        @if (auth.isLoggedIn()) { <button class="quiet" (click)="logout()">Déconnexion</button> }
        @else { <button class="quiet" (click)="login()">Connexion</button> }
      </div>
    </header>
    <div class="layout"><aside><nav aria-label="Navigation principale">
      <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}"><i>⌂</i> Accueil</a>
      <a routerLink="/orders" routerLinkActive="active"><i>≡</i> Commandes</a>
      <a routerLink="/customers" routerLinkActive="active"><i>◎</i> Clients</a>
      @if (admin) { <a routerLink="/products" routerLinkActive="active"><i>▦</i> Produits</a> }
    </nav><div class="signature">FALAG YOUSSEF<br><small>BDCC · TP 05</small></div></aside>
    <main><router-outlet /></main></div>
  `
})
export class AppComponent {
  readonly auth = inject(KeycloakService);
  get username() { return this.auth.getKeycloakInstance().tokenParsed?.['preferred_username'] ?? 'Visiteur'; }
  get admin() { return this.auth.getKeycloakInstance().hasRealmRole('ADMIN'); }
  login() { return this.auth.login(); }
  logout() { return this.auth.logout(location.origin + '/'); }
}

@Component({
  standalone: true, imports: [RouterLink],
  template: `
    <section class="intro"><p class="eyebrow">Espace commercial</p><h1>Le comptoir<span>.</span></h1>
    <p class="lede">Retrouvez les commandes, les clients et les articles de la maison.</p></section>
    <div class="directory">
      <a routerLink="/orders"><div><h2>Commandes</h2><p>Suivre les ventes et consulter leurs lignes de détail.</p></div><b>↗</b></a>
      <a routerLink="/customers"><div><h2>Clients</h2><p>Retrouver les coordonnées des maisons partenaires.</p></div><b>↗</b></a>
      @if (auth.getKeycloakInstance().hasRealmRole('ADMIN')) {
        <a routerLink="/products"><div><h2>Produits</h2><p>Consulter les références, les prix et le stock disponible.</p></div><b>↗</b></a>
      }
    </div>`
})
export class HomeComponent { readonly auth = inject(KeycloakService); }

@Component({
  standalone: true, imports: [RouterLink],
  template: `<p class="eyebrow">Autorisation · 403</p><h1>Accès réservé<span>.</span></h1>
    <p class="lede">Votre compte ne possède pas le rôle requis pour cette page.</p><a routerLink="/">Retour à l’accueil</a>`
})
export class ForbiddenComponent {}

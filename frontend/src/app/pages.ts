import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, Input, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Observable, catchError, map, of, switchMap } from 'rxjs';
import { inventory, orders } from './auth';
import { Customer, Detail, Order, OrderState, Product } from './models';

function load<T>(request: Observable<T>) {
  return toSignal(request.pipe(
    map(value => ({ value, message: '' })),
    catchError(() => of({ value: null, message: 'Chargement impossible. Vérifiez votre session et la disponibilité du service.' }))
  ), { initialValue: { value: null, message: 'Chargement…' } });
}

@Component({
  selector: 'app-state', standalone: true,
  template: `<span [class]="'badge ' + state"><i></i>{{ labels[state] }}</span>`
})
export class StateComponent {
  @Input({required:true}) state!: OrderState;
  readonly labels = { PENDING: 'En attente', CONFIRMED: 'Confirmée', CANCELED: 'Annulée' };
}

@Component({
  standalone: true, imports: [DatePipe, CurrencyPipe, RouterLink, StateComponent],
  template: `
    <p class="eyebrow">Journal des ventes</p><h1>Commandes<span>.</span></h1>
    <p class="lede">Consultez les commandes et suivez leur traitement.</p>
    @if (result().value; as rows) {
      <div class="metrics"><div><small>Commandes</small><strong>{{ rows.length }}</strong></div>
        <div><small>Confirmées</small><strong>{{ confirmed() }}</strong></div>
        <div><small>En attente</small><strong>{{ pending() }}</strong></div></div>
      <section class="panel"><div class="panel-head"><h2>Registre des commandes</h2><span>{{ rows.length }} commandes</span></div>
      <div class="scroll"><table><thead><tr><th>Référence</th><th>Client</th><th>Date</th><th>Statut</th><th class="num">Lignes</th><th class="num">Montant</th><th></th></tr></thead>
      <tbody>@for (row of rows; track row.id) {<tr><td><a class="ref" [routerLink]="['/order-details',row.id]">{{ row.id }}</a></td>
        <td>{{ row.customer }}</td><td>{{ row.date | date:'dd MMM yyyy' }}</td><td><app-state [state]="row.state"/></td>
        <td class="num">{{ row.itemCount }}</td><td class="num">{{ row.total | currency:'MAD':'code' }}</td><td><a class="arrow" [routerLink]="['/order-details',row.id]" [attr.aria-label]="'Ouvrir '+row.id">↗</a></td></tr>}
      @empty {<tr><td colspan="7">Aucune commande.</td></tr>}</tbody></table></div></section>
    } @else {<p role="status">{{result().message}}</p>}`
})
export class OrdersComponent {
  readonly result = load(inject(HttpClient).get<Order[]>(orders + '/orders'));
  readonly confirmed = computed(() => this.result().value?.filter(o => o.state === 'CONFIRMED').length);
  readonly pending = computed(() => this.result().value?.filter(o => o.state === 'PENDING').length);
}

@Component({
  standalone: true, imports: [RouterLink, CurrencyPipe, DatePipe, StateComponent],
  template: `
    <a routerLink="/orders" class="back">← Toutes les commandes</a>
    @if (result().value; as data) {
      <p class="eyebrow">Bon de commande</p><h1>{{ data.order.id }}<span>.</span></h1>
      <p class="lede">{{ data.order.customer }} <span class="sep">/</span> {{ data.order.date | date:'longDate' }} <span class="sep">/</span> <app-state [state]="data.order.state"/></p>
      <section class="panel"><div class="panel-head"><h2>Articles commandés</h2><span>{{ data.items.length }} lignes</span></div>
      <div class="scroll"><table><thead><tr><th>Produit</th><th>Référence</th><th class="num">Quantité</th><th class="num">Prix unitaire</th><th class="num">Montant</th></tr></thead>
      <tbody>@for (line of data.items; track line.productId) {<tr><td><b>{{ line.name }}</b><small class="sub">{{ line.category }}</small></td>
        <td class="code">{{ line.productId }}</td><td class="num">{{ line.quantity }}</td><td class="num">{{ line.price | currency:'MAD':'code' }}</td>
        <td class="num">{{ line.amount | currency:'MAD':'code' }}</td></tr>}</tbody></table></div>
      <div class="total"><span>Total commande</span><strong>{{ data.order.total | currency:'MAD':'code' }}</strong></div></section>
    } @else {<p role="status">{{result().message}}</p>}`
})
export class OrderDetailsComponent {
  private readonly http = inject(HttpClient);
  readonly result = load(inject(ActivatedRoute).paramMap.pipe(switchMap(params =>
    this.http.get<Detail>(orders + '/orders/' + encodeURIComponent(params.get('id')!)))));
}

@Component({
  standalone: true,
  template: `<p class="eyebrow">Répertoire commercial</p><h1>Clients<span>.</span></h1>
    <p class="lede">Les coordonnées des maisons partenaires.</p>
    @if (result().value; as rows) { <section class="panel"><div class="panel-head"><h2>Maisons partenaires</h2><span>{{rows.length}} clients</span></div>
      <div class="scroll"><table><thead><tr><th>Référence</th><th>Maison</th><th>Ville</th><th>Adresse e-mail</th></tr></thead><tbody>
      @for (row of rows; track row.id) {<tr><td class="code">{{row.id}}</td><td><b>{{row.name}}</b></td><td>{{row.city}}</td><td><a [href]="'mailto:'+row.email">{{row.email}}</a></td></tr>}</tbody></table></div></section>
    } @else {<p role="status">{{result().message}}</p>}`
})
export class CustomersComponent {
  readonly result = load(inject(HttpClient).get<Customer[]>(inventory + '/customers'));
}

@Component({
  standalone: true, imports: [CurrencyPipe],
  template: `<p class="eyebrow">Inventaire</p><h1>Produits<span>.</span></h1>
    <p class="lede">Les références du catalogue et leur disponibilité.</p>
    @if (result().value; as rows) {<section class="panel"><div class="panel-head"><h2>Catalogue</h2><span>{{rows.length}} références</span></div>
      <div class="scroll"><table><thead><tr><th>Référence</th><th>Produit</th><th>Famille</th><th class="num">Prix</th><th class="num">Stock</th></tr></thead><tbody>
      @for (row of rows; track row.id) {<tr><td class="code">{{row.id}}</td><td><b>{{row.name}}</b></td><td>{{row.category}}</td>
      <td class="num">{{row.price | currency:'MAD':'code'}}</td><td class="num">{{row.stock}}</td></tr>}</tbody></table></div></section>
    } @else {<p role="status">{{result().message}}</p>}`
})
export class ProductsComponent {
  readonly result = load(inject(HttpClient).get<Product[]>(inventory + '/products'));
}

export interface Customer { id: string; name: string; city: string; email: string; }
export interface Product { id: string; name: string; category: string; price: number; stock: number; }
export type OrderState = 'PENDING' | 'CONFIRMED' | 'CANCELED';
export interface Order { id: string; date: string; customer: string; state: OrderState; itemCount: number; total: number; }
export interface Line { productId: string; name: string; category: string; price: number; quantity: number; amount: number; }
export interface Detail { order: Order; items: Line[]; }

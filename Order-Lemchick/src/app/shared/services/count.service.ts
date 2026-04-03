import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CountService {

  constructor() { }

  private cartCountSubject = new BehaviorSubject<number>(0);
  private ordersCountSubject = new BehaviorSubject<number>(0);

  cartCount$ = this.cartCountSubject.asObservable();
  ordersCount$ = this.ordersCountSubject.asObservable();

  updateCartCount(count: number) {
    this.cartCountSubject.next(count);
    
  }

  updateOrdersCount(count: number) {
    this.ordersCountSubject.next(count);
  }
}

import { Component } from '@angular/core';
import { AuthService } from '../../shared/services/auth.service';
import { DataService } from '../../shared/services/data.service';

@Component({
  selector: 'app-merchant-orders',
  standalone: false,
  templateUrl: './merchant-orders.component.html',
  styleUrl: './merchant-orders.component.scss'
})
export class MerchantOrdersComponent {

  user: any;
  orders: any[] = [];
  loading: boolean = false;

  constructor(
    private auth: AuthService,
    private data: DataService
  ) { }

  ngOnInit(): void {
    this.user = this.auth.getUser();
    if (this.user?.id) {
      console.log("user details",this.user)
      this.loadMerchantOrders();
      console.log("user...")
    }
  }

  /** Load all orders containing merchant's products */
  loadMerchantOrders() {
    if (!this.user?.id) {
    console.warn('User not defined');
    return;
  }

    this.loading = true;
console.log("user id",this.user.id)
    this.data.getData(`/orders/merchant-orders/${this.user.id}`).subscribe({
      next: (res: any) => {
        console.log("merch-orders",res)
        if (res && res.success) {
          this.orders = res.data;
console.log('merchantItems:', this.orders[0]?.merchantItems);

        }
        this.loading = false;
      },
      error: (err:any) => {
        console.error('Failed to fetch merchant orders', err);
        this.loading = false;
      }
    });
  }

  /** Get user details safely */
  getUserDetail(order: any, field: string) {
    return order.user?.[field] || 'N/A';
  }

  openInMaps(latlng: any) {
  if (!latlng || !latlng.latitude || !latlng.longitude) return;

  const url = `https://www.google.com/maps?q=${latlng.latitude},${latlng.longitude}`;
  window.open(url, '_blank');
}

acceptOrder(order: any) {

  // Instant UI update
  order.merchantStatus = 'accepted';

  const payload = {
    orderId: order.orderId,      // same as in delivered flow
    merchantId: this.user.id,    // logged-in merchant ID
    status: 'accepted'
  };

  this.data.postData('/orders/update-status', payload).subscribe({
    next: (res: any) => {
      console.log('Order accepted successfully', res);
    },
    error: (err: any) => {
      console.error('Failed to accept order', err);
    }
  });
}


markAsDelivered(order: any) {

  // Update UI instantly
  order.merchantStatus = 'delivered';

  const payload = { 
    orderId: order.orderId,      // correct field from backend response
    merchantId: this.user.id,    // logged-in merchant ID
    status: 'delivered'
  };

  this.data.postData('/orders/update-status', payload).subscribe({
    next: (res: any) => {
      console.log('Order status updated', res);
    },
    error: (err: any) => {
      console.error('Failed to update status', err);
    }
  });
}




}

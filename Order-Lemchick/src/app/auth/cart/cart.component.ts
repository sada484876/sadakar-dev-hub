import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../shared/services/auth.service';
import { DataService } from '../../shared/services/data.service';
import { UtilService } from '../../shared/services/util.service';

interface Product {
  name: string;
  description: string;
  price: number;
  image: string;
  quantity: number;
}

@Component({
  selector: 'app-cart',
  standalone: false,
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.scss',
})
export class CartComponent {
  user: any;
  cartItems: any[] = [];
  totalAmount = 0;
  cartTotal: number = 0;
  itemCount: number = 0;

  sameDaySlots: string[] = [];
  sameDayDate: string = '';

  scheduledSlots: any[] = [];
  deliveryType: 'today' | 'schedule' | '' = '';

  paymentMethod: string = '';
  // Previously: selectedSlot: string = '';
  selectedSlot: { date: string; slot: string } | null = null;

  userLatLng: { latitude: number; longitude: number } | null = null;
  userAddress: string = '';

  showSuccessScreen: boolean = false;

  

  constructor(
    private router: Router,
    private auth: AuthService,
    private data: DataService,
    private util :UtilService
  ) {}

  ngOnInit() {
    this.user = this.auth.getUser();
    if (this.user?.id) {
      this.loadCart();
      this.getDeliverySlots();
      this.getCurrentLocation();
    }
  }

  async getCurrentLocation() {
    const vm = this;

    if (!navigator.geolocation) {
      console.warn('Geolocation is not supported in this browser.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;
        this.userLatLng = { latitude, longitude };

        console.log('Captured Coordinates:', latitude, longitude);
        const reqObj = { lat: latitude, lng: longitude };
        vm.data
          .postData('/googlemaps/reverse-geocode', reqObj)
          .subscribe({
            next: (res: any) => {
              console.log('Reverse geocode response:', res);

              if (res && res.results && res.results.length > 0) {
              const address = res.results[0].formatted_address || 'Unknown location';

              this.userAddress = address;
              console.log("user Lat Lng",this.userLatLng);
              console.log("User Address",this.userAddress);
             } else {
                console.warn('No valid address received from backend');
              }
            },
            error: (err: any) => {
              console.error('Failed to fetch address from backend:', err);
            },
          });
      },
      (error) => {
        console.error('Error getting location:', error.message);
        switch (error.code) {
          case error.PERMISSION_DENIED:
            console.error('User denied the request for Geolocation.');
            break;
          case error.POSITION_UNAVAILABLE:
            console.error('Location information is unavailable.');
            break;
          case error.TIMEOUT:
            console.error('The request to get user location timed out.');
            break;
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  }

  /** Load cart from backend */
  loadCart() {
    this.data.getData(`/cart/${this.user.id}`).subscribe({
      next: (res: any) => {
        this.cartItems = res.items || [];
        this.cartTotal = res.cartTotal || 0;
        this.itemCount = res.itemCount || 0;
      },
      error: (err: any) => console.error('Cart load error:', err),
    });
  }

  /** Fetch delivery slots */
  getDeliverySlots() {
    this.data.getData(`/deliveryslots/slots`).subscribe({
      next: (res: any) => {
        this.sameDaySlots = res.sameDay?.slots || [];
        this.sameDayDate = res.sameDay?.date || '';
        this.scheduledSlots = res.scheduled.data || [];
      },
      error: (err: any) => console.error('Slots loading error:', err),
    });
  }

  /** Increase quantity */
  increase(item: any) {
    this.changeQty(item, 'plus');
  }

  /** Decrease quantity */
  decrease(item: any) {
    this.changeQty(item, 'minus');
  }

  
  changeQty(item: any, action: 'plus' | 'minus') {
  const step = item.type === 'WEIGHT' ? 0.1 : 1;

  // Define minimum allowed qty
  const minQty = item.type === 'WEIGHT' ? 0.1 : 1;

  // Prevent going below minimum
  if (action === 'minus' && item.qty <= minQty) {
    return; // do nothing
  }

  let newQty =
    action === 'plus'
      ? item.qty + step
      : item.qty - step;

  // Round properly
  item.qty = Number(newQty.toFixed(item.type === 'WEIGHT' ? 1 : 0));

  // Update total
  item.total = Number((item.qty * item.price).toFixed(0));

  // Update backend
  this.data
    .postData(`/cart/update`, {
      userId: this.user.id,
      productId: item.productId,
      qty: item.qty,
      total: item.total,
    })
    .subscribe({
      next: () => this.calculateCartTotal(),
      error: (err: any) => console.error('Failed to update cart item', err),
    });
}

  /** Remove item from cart */
  removeItem(productId: string) {
    this.data
      .deleteData(`/cart/remove/${this.user.id}/${productId}`)
      .subscribe({
        next: () => this.loadCart(),
        error: (err: any) => console.error('Failed to remove item', err),
      });
  }
  
  /** Calculate total amount */
  calculateCartTotal() {
    this.cartTotal = this.cartItems.reduce((acc, item) => acc + item.total, 0);
    this.itemCount = this.cartItems.reduce((acc, item) => acc + item.qty, 0);
  }

  /** Select same-day slot */
 selectSameDaySlot(slot: string) {
  this.selectedSlot = { date: this.sameDayDate, slot };
  this.paymentMethod = '';
}

selectScheduledSlot(event: any) {
  const [date, slot] = event.target.value.split('|');
  this.selectedSlot = { date, slot };
  this.paymentMethod = '';
}

  /** Select payment method */
  selectPayment(method: string) {
    this.paymentMethod = method;
  }

  /** Place order */
  placeOrder() {
    if (!this.selectedSlot || !this.paymentMethod) return;

    const payload = {
      userId: this.user.id,
      userContact: this.user.contact,
      userLatLng: this.userLatLng,
      userAddress: this.userAddress,
      items: this.cartItems,
      totalAmount: this.cartTotal,
      paymentMethod: this.paymentMethod,
      deliverySlot: this.selectedSlot,
    };
    console.log('Order Details', payload);

    this.data.postData(`/orders/createorder`, payload).subscribe({
      next: (res: any) => {
        this.util.success("Order placed successfully!")
        this.clearCart();
        this.showSuccessScreen = true;
        setTimeout(() => {
        this.showSuccessScreen = false;
        this.router.navigate(['/layout/home']);
      }, 2000);

        // this.router.navigate(['/layout/home']);
      },
      error: (err: any) => console.error('Order placement error:', err),
    });
  }

  /** Clear cart after order */
  clearCart() {
    this.data.deleteData(`/cart/clear/${this.user.id}`).subscribe({
      next: () => {
        this.cartItems = [];
        this.cartTotal = 0;
        this.itemCount = 0;
      },
      error: (err: any) => console.error('Failed to clear cart', err),
    });
  }
}

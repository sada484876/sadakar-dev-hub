import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../shared/services/auth.service';
import { DataService } from '../../../shared/services/data.service';

@Component({
  selector: 'app-header',
  standalone: false,
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent implements OnInit {
  orders: any[] = [];
   pendingCount: number = 0;
  user: any;

  constructor(
    private router: Router,
    private _auth: AuthService,
    private data: DataService
  ) {}

  ngOnInit() {
    this.user = this._auth.getUser();
    if (this.user?.id) {
    this.loadMerchantOrders();
  }
  }

  loadMerchantOrders() {
    if (!this.user?.id) {
      console.warn('User not defined');
      return;
    }

    console.log('user id', this.user.id);
    this.data.getData(`/orders/merchant-orders/${this.user.id}`).subscribe({
      next: (res: any) => {
        console.log('merch-orders', res);
        if (res && res.success) {
          this.orders = res.data;
          console.log("Data",this.orders)
          this.pendingCount = this.orders.filter(o => o.merchantStatus === 'new').length;
        }
      },
      error: (err: any) => {
        console.error('Failed to fetch merchant orders', err);
      },
    });
  }

  onLogout() {
    this._auth.clearUser();
    this.router.navigate(['/']);
  }
}

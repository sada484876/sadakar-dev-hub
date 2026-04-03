import { Component, OnInit } from '@angular/core';
import { DataService } from '../../shared/services/data.service';

@Component({
  selector: 'app-dashboard',
  standalone: false,
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit {

  totalOrders = 0;
  pendingOrders = 0;
  completedOrders = 0;
  newOrders = 0;
  totalRevenue = 0;

  totalCustomers = 0;
  totalMerchants = 0;

  recentOrders: any[] = [];

  constructor(private _data: DataService) {}

  ngOnInit(): void {
    this.loadOrders();
    this.fetchCustomers(); // Load customer count
    this.fetchMerchants();
  }

  loadOrders() {
    this._data.getData('/orders/allorders').subscribe(
      (res: any) => {
        if (res.success) {
          const orders = res.data;
          // Reset values
          this.totalOrders = orders.length;
          this.newOrders = 0;
          this.pendingOrders = 0;
          this.completedOrders = 0;
          this.totalRevenue = 0;

          orders.forEach((order: any) => {
            const merchants = order.itemsByMerchant;
            const merchantStatuses = merchants.map((m: any) => m.status);

            // ===== Count Orders =====
            if (merchantStatuses.includes('new')) {
              this.newOrders++;
            }

            if (merchantStatuses.includes('accepted')) {
              this.pendingOrders++;
            }

            if (merchantStatuses.includes('delivered')) {
              this.completedOrders++;
            }

            // ===== Revenue Calculation (Only Delivered Merchants) =====
            const deliveredRevenue = merchants
              .filter((m: any) => m.status === 'delivered')
              .reduce((sum: number, m: any) => {
                return sum + (m.totalAmount || m.amount || m.total || 0);
              }, 0);

            if (deliveredRevenue > 0) {
              console.log("Delivered Order:", order.id, "Revenue:", deliveredRevenue);
            }

            this.totalRevenue += deliveredRevenue;
          });

          // Recent 5 orders
          this.recentOrders = orders.slice(0, 5);
        }
      },
      (err: any) => console.error('Error loading orders', err)
    );
  }

  fetchCustomers() {
  this._data.getData('/api/auth/allcustomers')
    .subscribe(
      (res:any) => {
        if(res.success) {
        this.totalCustomers = res.data.length; // <-- update total customers

        }
      },
      (err:any) => {
        console.error('Error fetching customers', err);
      }
    );
}
fetchMerchants() {
    this._data.getData('/api/auth/allmerchants').subscribe(
      (res: any) => {
        if (res.success) {
        this.totalMerchants = res.data.length; // <-- update total merchants

        }
      },
      (err: any) => console.error('Error fetching merchants', err)
    );
  }

}

import { Component, OnInit } from '@angular/core';
import { DataService } from '../../shared/services/data.service';

@Component({
  selector: 'app-orders',
  standalone: false,
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.scss']
})
export class OrdersComponent implements OnInit {

  orders: any[] = [];

  page = 1;
  limit = 10;
  totalPages = 0;

  constructor(private _data: DataService) {}

  ngOnInit(): void {
    this.fetchOrders();
  }

  fetchOrders(page: number = 1) {
    this.page = page;

    this._data
      .getData(`/orders/allorders?page=${this.page}&limit=${this.limit}`)
      .subscribe(
        (res: any) => {
          if (res.success) {
            this.orders = res.data;
            this.totalPages = res.totalPages; // backend must send this
          }
        },
        (err: any) => console.error('Error fetching orders', err)
      );
  }

  prevPage() {
    if (this.page > 1) {
      this.fetchOrders(this.page - 1);
    }
  }

  nextPage() {
    if (this.page < this.totalPages) {
      this.fetchOrders(this.page + 1);
    }
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.fetchOrders(page);
    }
  }

  get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  getFormattedDate(createdAt: any): string {
    if (!createdAt) return '';
    if (createdAt.toDate) return createdAt.toDate().toLocaleString();
    if (createdAt._seconds) return new Date(createdAt._seconds * 1000).toLocaleString();
    return new Date(createdAt).toLocaleString();
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'delivered': return 'bg-success';
      case 'pending': return 'bg-danger';
      case 'new': return 'bg-warning text-dark';
      case 'cancelled': return 'bg-secondary';
      default: return 'bg-primary text-white';
    }
  }
}
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { DataService } from '../../shared/services/data.service';
import { AuthService } from '../../shared/services/auth.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { OrderDetailsComponent } from './order-details/order-details.component';

@Component({
  selector: 'app-orders',
  standalone: false,
  templateUrl: './orders.component.html',
  styleUrl: './orders.component.scss'
})
export class OrdersComponent {

  orders: any[] = [];
  user: any;
  userId: string = '';

  constructor(
    private router: Router,
    private data: DataService,
    private auth: AuthService,
    private modalService: NgbModal
  ) {}

  ngOnInit() {
    this.user = this.auth.getUser();

    if (this.user?.id) {
      this.userId = this.user.id;
      this.getOrders();
    }
  }

  getOrders() {
    if (!this.userId) return;

    this.data.getData(`/orders/${this.userId}`).subscribe({
      next: (res: any) => {
        this.orders = res.orders || [];
        this.orders.sort((a, b) => {
        const dateA = a.createdAt?._seconds ? a.createdAt._seconds : new Date(a.createdAt).getTime() / 1000;
        const dateB = b.createdAt?._seconds ? b.createdAt._seconds : new Date(b.createdAt).getTime() / 1000;
        return dateB - dateA; // descending order
      });
      },
      error: (err: any) => {
        console.error("Error loading orders:", err);
      }
    });
  }

  formatDate(ts: any) {
  if (!ts) return '';

  if (ts.toDate) {
    return ts.toDate().toLocaleString();
  }
  if (ts._seconds) {
    const date = new Date(ts._seconds * 1000);
    return date.toLocaleString();
  }
  return new Date(ts).toLocaleString();
}

  viewOrderDetails(order: any) {
    const modalRef = this.modalService.open(OrderDetailsComponent, {
      backdrop: 'static',
      size: 'sm'
    });
    modalRef.componentInstance.order = order;
  }
}

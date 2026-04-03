import { Component } from '@angular/core';
import { DataService } from '../../shared/services/data.service';

@Component({
  selector: 'app-customers',
  standalone: false,
  templateUrl: './customers.component.html',
  styleUrl: './customers.component.scss'
})
export class CustomersComponent {

  customers: any[] = [];

  // pagination state
  page = 1;
  limit = 10;
  totalPages = 0;
  total = 0;
  loading = false;

  newCustomer = {
    name: '',
    email: '',
    contact: '',
    type: 'customer'
  };

  constructor(private _data: DataService) {}

  ngOnInit(): void {
    this.fetchCustomers();
  }

  fetchCustomers(page: number = this.page) {
    this.loading = true;
    this.page = page;

    const query = `/api/auth/allcustomers?_page=${this.page}&_limit=${this.limit}`;

    this._data.getData(query).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.customers = res.data;
          this.totalPages = res.totalPages;
          this.total = res.total;
        }
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Error fetching customers', err);
        this.loading = false;
      }
    });
  }

  nextPage() {
    if (this.page < this.totalPages) {
      this.fetchCustomers(this.page + 1);
    }
  }

  prevPage() {
    if (this.page > 1) {
      this.fetchCustomers(this.page - 1);
    }
  }

  addCustomer() {
    if (!this.newCustomer.name || !this.newCustomer.contact) {
      alert("Name & Phone are required");
      return;
    }

    const payload = {
      ...this.newCustomer,
      createdAt: new Date()
    };

    this._data.postData('/api/auth/customer', payload).subscribe({
      next: (res: any) => {
        if (res.success) {
          // reload first page after add
          this.fetchCustomers(1);
          this.newCustomer = { name: '', email: '', contact: '', type: 'customer' };
        }
      },
      error: (err: any) => console.error(err)
    });
  }
}

import { Component } from '@angular/core';
import { DataService } from '../../shared/services/data.service';
import { UtilService } from '../../shared/services/util.service';

declare var bootstrap: any;

@Component({
  selector: 'app-products',
  standalone: false,
  templateUrl: './products.component.html',
  styleUrl: './products.component.scss',
})
export class ProductsComponent {
  products: any[] = [];
  categories: any[] = [];

  // Pagination states
  page: number = 1;
  limit: number = 10;
  totalPages: number = 0;
  totalItems: number = 0;

  newProduct: any = {
    name: '',
    categoryId: '',
    type: '',
  };

  constructor(private _data: DataService, private util: UtilService) {}

  ngOnInit(): void {
    this.fetchCategories();
    this.fetchProducts();
  }

  fetchCategories() {
    this._data.getData('/categories/allcategories').subscribe(
      (res: any) => {
        this.categories = res.data || [];
      },
      (err: any) => console.error('Error fetching categories', err)
    );
  }

  fetchProducts() {
    this._data
      .getData(`/products/allproducts?_page=${this.page}&_limit=${this.limit}`)
      .subscribe(
        (res: any) => {
          if (res.success) {
            this.products = res.data;
            this.totalPages = res.totalPages;
            this.totalItems = res.total;
          }
        },
        (err: any) => console.error('Error fetching products', err)
      );
  }

  nextPage() {
    if (this.page < this.totalPages) {
      this.page++;
      this.fetchProducts();
    }
  }

  prevPage() {
    if (this.page > 1) {
      this.page--;
      this.fetchProducts();
    }
  }

  addProduct() {
    if (
      !this.newProduct.name ||
      !this.newProduct.categoryId ||
      !this.newProduct.type
    ) {
      alert('Please fill all required fields!');
      return;
    }

    this._data.postData('/products/addproduct', this.newProduct).subscribe(
      (res: any) => {
        if (res.success) {
          // Refresh page after adding
          this.fetchProducts();

          this.newProduct = {
            name: '',
            categoryId: '',
            type: '',
          };

          const modalEl = document.getElementById('addProductModal');
          const modal =
            bootstrap.Modal.getInstance(modalEl) ||
            new bootstrap.Modal(modalEl);
          modal.hide();

          this.util.success('Product added successfully!');
        }
      },
      (err: any) => console.error('Error adding product', err)
    );
  }
}

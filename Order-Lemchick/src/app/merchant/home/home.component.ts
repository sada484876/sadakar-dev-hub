import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../shared/services/auth.service';
import { DataService } from '../../shared/services/data.service';

declare var bootstrap: any;

@Component({
  selector: 'app-home',
  standalone: false,
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {

  user: any;
  allProducts: any[] = [];
  addedProducts: any[] = [];
  remainingProducts: any[] = [];

  categoryId: string = '';
  selectedProduct: any = null;
  enteredPrice: number = 0;
  enteredDescription: string = '';

  priceLabel: string = '';

  constructor(
    private _auth: AuthService,
    private _data: DataService
  ) {}

  ngOnInit() {
    this.user = this._auth.getUser();
    this.categoryId = this.user?.category?.id;

    if (this.categoryId) {
      this.getProductsByCategory(this.categoryId);
      this.getMerchantProducts();
    }
  }

  getProductsByCategory(categoryId: string) {
    this._data.getData(`/products/by-category/${categoryId}`).subscribe(
      (res: any) => {
        if (res.success) {
          this.allProducts = res.data;
          this.splitProducts();
        }
      }
    );
  }

  getMerchantProducts() {
    this._data.getData(`/products/merchant-products/${this.user.id}`).subscribe(
      (res: any) => {
        if (res.success) {
          console.log("Addedproducts",res)
          this.addedProducts = res.data;
          this.splitProducts();
        }
      }
    );
  }

  splitProducts() {
    const addedIds = this.addedProducts.map(p => p.productId);

    this.remainingProducts = this.allProducts.filter(p =>
      !addedIds.includes(p.id)
    );
  }

  openAddModal(product: any) {
    this.selectedProduct = product;
    this.enteredPrice = 0;

    // 🔥 Set dynamic price label
    this.priceLabel = product.type === 'WEIGHT'
      ? 'Price Per Kg / Lit'
      : 'Price Per Unit';

    const modal = new bootstrap.Modal(document.getElementById('addProductModal')!);
    modal.show();
  }

  addProduct() {
    const payload = {
      productId: this.selectedProduct.id,
      price: this.enteredPrice,
      description: this.enteredDescription,
      type: this.selectedProduct.type,
      merchantId: this.user.id,
      name: this.selectedProduct.name
    };
    this._data.postData('/products/merchant-products/add', payload).subscribe(
      (res: any) => {
        if (res.success) {
          // update UI
          this.addedProducts.push(payload);
          this.splitProducts();

          bootstrap.Modal.getInstance(document.getElementById('addProductModal')!)?.hide();
        }
      }
    );
  }

  removeProduct(product: any) {
    this._data.deleteData(`/products/merchant-products/remove/${this.user.id}/${product.productId}`)
      .subscribe((res: any) => {
        if (res.success) {
          this.addedProducts = this.addedProducts.filter(p => p.productId !== product.productId);
          this.splitProducts();
        }
      });
  }
}

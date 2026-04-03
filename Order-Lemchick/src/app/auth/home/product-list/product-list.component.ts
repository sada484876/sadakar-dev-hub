import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DataService } from '../../../shared/services/data.service';
import { AuthService } from '../../../shared/services/auth.service';
import { UtilService } from '../../../shared/services/util.service';

@Component({
  selector: 'app-product-list',
  standalone: false,
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.scss',
})
export class ProductListComponent {
  categoryId: string | null = null;
  products: any[] = [];
  user: any;
  userId: string | null = null;
  cartItems: any[] = [];
  loading = true;
searchText = '';
allProducts: any[] = [];

  constructor(
    private router: Router,
    private _data: DataService,
    private auth: AuthService,
    private util: UtilService,
    private route: ActivatedRoute
  ) {
    const nav = this.router.getCurrentNavigation();
    this.categoryId = nav?.extras?.state?.['categoryId'] || null;
  }

  ngOnInit() {
    this.loadUser();
    if (this.userId) {
      this.loadCart();
    }
    if (this.categoryId) {
      this.loadProductsByCategory(this.categoryId);
    } else {
      this.router.navigate(['/layout/home']);
    }
  }

  loadUser() {
    this.user = this.auth.getUser(); // <-- Get user object
    this.userId = this.user?._id || this.user?.id; // <-- pick your correct field
  }

  loadProductsByCategory(categoryId: string) {
    this._data
      .getData(`/products/by-category-merchants-products/${categoryId}`)
      .subscribe({
        next: (res: any) => {
          const cartProductIds = this.cartItems.map((c) => c.productId);
          const mappedProducts = (res.data || [])
            .filter((p: any) => !cartProductIds.includes(p.id))
            .map((p: any) => {
              const defaultQty = p.type === 'UNIT' ? 1 : 0.1;
              return {
                ...p,
                qty: defaultQty,
                total: +(p.price * defaultQty).toFixed(2),
              };
            });
            this.allProducts = [...mappedProducts];
          this.products = [...mappedProducts];
          this.loading = false;

        },
        error: (err: any) => console.error('Error loading products:', err),
      });
  }

  goBack() {
    this.router.navigate(['/layout/home']);
  }

  changeQty(product: any, action: string) {
    const step = product.type === 'UNIT' ? 1 : 0.1;

    if (action === 'plus') {
      product.qty += step;
    } else if (action === 'minus' && product.qty > step) {
      product.qty -= step;
    }

    this.calculateTotal(product);
  }

  calculateTotal(product: any) {
    product.total = +(product.price * product.qty).toFixed(2);
    product.qty = +product.qty.toFixed(3);
  }

  updatePrice(product: any) {
    product.total = product.price * product.qty;
  }

  addToCart(product: any) {
    const payload = {
      userId: this.userId,
      productId: product.id,
      name: product.name,
      price: product.price,
      qty: product.qty,
      type: product.type,
      total: product.total,
      merchantId: product.merchantId,
    };
    console.log('Cart to Add Data', payload);
    this._data.postData('/cart/add', payload).subscribe({
      next: (res: any) => {
        this.util.success('Produt Added to Cart!');
        this.products = this.products.filter((p) => p.id !== product.id);
        this.allProducts = this.allProducts.filter(p => p.id !== product.id);

      },
      error: (err: any) => {
        console.error('Error adding to cart:', err);
      },
    });
  }

  filterProducts() {
  const text = this.searchText.toLowerCase().trim();

  if (!text) {
    this.products = [...this.allProducts];
    return;
  }

  this.products = this.allProducts.filter(p =>
    p.name.toLowerCase().includes(text) ||
    (p.description && p.description.toLowerCase().includes(text))
  );
}


  loadCart() {
    console.log('User ID:', this.userId);
    this._data.getData(`/cart/${this.userId}`).subscribe({
      next: (res: any) => {
        this.cartItems = res.items || [];
      },
      error: (err: any) => console.error('Error loading cart:', err),
    });
  }
}

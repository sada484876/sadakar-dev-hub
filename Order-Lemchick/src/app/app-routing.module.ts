import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './no-auth/login/login.component';
import { HomeComponent } from './auth/home/home.component';
import { LayoutComponent } from './auth/layout/layout.component';
import { OrdersComponent } from './auth/orders/orders.component';
import { ProductListComponent } from './auth/home/product-list/product-list.component';
import { ViewProductComponent } from './auth/home/view-product/view-product.component';
import { CartComponent } from './auth/cart/cart.component';
import { OrderDetailsComponent } from './auth/orders/order-details/order-details.component';
import { authGuard } from './shared/helpers/auth.guard';

const routes: Routes = [

  // Public/login route
  { path: '', component: LoginComponent },

  // User layout pages (protected)
  {
    path: 'layout',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: 'home', component: HomeComponent },
      { path: 'orders', component: OrdersComponent },
      { path: 'order-details', component: OrderDetailsComponent },
      { path: 'product-list', component: ProductListComponent },
      { path: 'view-product', component: ViewProductComponent },
      { path: 'cart', component: CartComponent },

      // default redirect for layout
      { path: '', redirectTo: 'home', pathMatch: 'full' }
    ]
  },

  // Lazy-loaded admin & merchant modules (protected)
  { 
    path: 'admin', 
    loadChildren: () => import('./admin/admin.module').then(m => m.AdminModule),
    canActivate: [authGuard]
  },

  { 
    path: 'merchant', 
    loadChildren: () => import('./merchant/merchant.module').then(m => m.MerchantModule),
    canActivate: [authGuard]
  },

  // Wildcard
  { path: '**', redirectTo: '' }
];


@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }

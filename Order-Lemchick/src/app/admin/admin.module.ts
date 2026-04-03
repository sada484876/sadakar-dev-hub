import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AdminRoutingModule } from './admin-routing.module';
import { AdminComponent } from './admin.component';
import { LayoutComponent } from './layout/layout.component';
import { HomeComponent } from './home/home.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { MerchantsComponent } from './merchants/merchants.component';
import { OrdersComponent } from './orders/orders.component';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { CustomersComponent } from './customers/customers.component';
import { CategoriesComponent } from './categories/categories.component';
import { ProductsComponent } from './products/products.component';
import { AdminUsersComponent } from './admin-users/admin-users.component';
import { FormsModule } from '@angular/forms';
import { SharedModule } from '../shared/shared.module';
import { BookingSlotsComponent } from './booking-slots/booking-slots.component';


@NgModule({
  declarations: [
    AdminComponent,
    LayoutComponent,
    HomeComponent,
    DashboardComponent,
    MerchantsComponent,
    OrdersComponent,
    CustomersComponent,
    CategoriesComponent,
    ProductsComponent,
    AdminUsersComponent,
    BookingSlotsComponent
  ],
  imports: [
    CommonModule,
    AdminRoutingModule,
    NgbTooltipModule,
    FormsModule,
    SharedModule
  ]
})
export class AdminModule { }

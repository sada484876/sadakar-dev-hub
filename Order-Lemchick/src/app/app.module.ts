import { APP_INITIALIZER, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { HomeComponent } from './auth/home/home.component';
import { LoginComponent } from './no-auth/login/login.component';
import { FormsModule } from '@angular/forms';
import { ToastrModule } from 'ngx-toastr';
import { LayoutComponent } from './auth/layout/layout.component';
import { HeaderComponent } from './auth/layout/header/header.component';
import { OrdersComponent } from './auth/orders/orders.component';
import { CartComponent } from './auth/cart/cart.component';
import { OrderDetailsComponent } from './auth/orders/order-details/order-details.component';
import { ProductListComponent } from './auth/home/product-list/product-list.component';
import { ViewProductComponent } from './auth/home/view-product/view-product.component';
import { SharedModule } from './shared/shared.module';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { SetLocationComponent } from './auth/home/set-location/set-location.component';


@NgModule({
  declarations: [
    AppComponent,
    HomeComponent,
    LoginComponent,
    LayoutComponent,
    HeaderComponent,
    OrdersComponent,
    CartComponent,
    OrderDetailsComponent,
    ProductListComponent,
    ViewProductComponent,
    SetLocationComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    ToastrModule.forRoot(),
    SharedModule,
    NgbTooltipModule,
    BrowserAnimationsModule,
    
    
    
  ],
  providers: [
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }

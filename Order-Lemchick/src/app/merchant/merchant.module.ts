import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MerchantRoutingModule } from './merchant-routing.module';
import { MerchantComponent } from './merchant.component';
import { LayoutComponent } from './layout/layout.component';
import { HomeComponent } from './home/home.component';
import { HeaderComponent } from './layout/header/header.component';
import { SharedModule } from '../shared/shared.module';
import { MerchantOrdersComponent } from './merchant-orders/merchant-orders.component';


@NgModule({
  declarations: [
    MerchantComponent,
    LayoutComponent,
    HomeComponent,
    HeaderComponent,
    MerchantOrdersComponent
  ],
  imports: [
    CommonModule,
    MerchantRoutingModule,
    SharedModule
  ]
})
export class MerchantModule { }

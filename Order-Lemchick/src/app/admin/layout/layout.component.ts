import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../shared/services/auth.service';

@Component({
  selector: 'app-layout',
  standalone: false,
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.scss'
})
export class LayoutComponent {

  
menu = [
  {
    title: "Home",
    links: [
      { url: "dashboard", title: "Dashboard", icon: "bi-speedometer2" },

      // Business entities
      { url: "merchants", title: "Merchants", icon: "bi-shop" },
      { url: "customers", title: "Customers", icon: "bi-people" },

      // Inventory / Items
      { url: "products", title: "Products", icon: "bi-box-seam" },
      { url: "categories", title: "Categories", icon: "bi-grid" },

      // Operations
      { url: "orders", title: "Orders", icon: "bi-bag-check" },
      { url: "booking-slots", title: "Booking Slots", icon: "bi-calendar-check" },

      // Administration
      { url: "admin-users", title: "Users", icon: "bi-person-badge" }
    ]
  }
];



  activeUrl = "";
  showMenu = true;
  menuHover = false;
  user: any;
  isDropdownOpen: boolean = false;
  loggedInAt: any;
  isCollapsed = false;

  showLogout = false;

  constructor(
    private router: Router,
    private auth: AuthService
  ) {
    const vm = this;
    vm.router.events.subscribe((event: any) => {
      vm.activeUrl = vm.router.url;
    });
  }


  toggleLogout(){}

  onLogout(){
        this.auth.clearUser();
          this.router.navigate(['/']);

  }
}

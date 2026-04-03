import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { DataService } from '../../../shared/services/data.service';
import { AuthService } from '../../../shared/services/auth.service';

@Component({
  selector: 'app-header',
  standalone: false,
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent {

  menuOpen = false;
  cartCount = 0;
  user: any = null;
activeTab: string = 'home';


  constructor(
    private router: Router,
    private data: DataService,
    private auth : AuthService
  ) {
    
  }

  ngOnInit(): void {

    this.user = this.auth.getUser();
    if (this.user?.id) {
      this.loadCart();
    }
  }
  


  loadCart() {
    this.data.getData(`/cart/${this.user.id}`).subscribe({
      next: (res: any) => {
        this.cartCount = res.itemCount || 0;
      },
      error: (err: any) => console.error('Cart load error:', err),
    });
  }

  toggleMenu(){
    this.menuOpen = !this.menuOpen;
  }

  onMenuSelect(path: string) {
    const vm = this;
    vm.router.navigate([path], {
      queryParams: { }
    });
  }
  logout(){
    this.auth.clearUser();
    this.router.navigate(['/']);
  }
}

import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { AuthService } from './shared/services/auth.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  standalone: false,
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit{

  constructor(
    private title: Title,
    private auth: AuthService
  ) {}

  ngOnInit() {
    const user = this.auth.getUser();

    if (user?.type === 'admin') {
      this.title.setTitle('Lemchick - Admin');
    } 
    else if (user?.type === 'merchant') {
      this.title.setTitle('Lemchick - Merchant');
    } 
    else {
      this.title.setTitle('Lemchick');
    }
  }
}

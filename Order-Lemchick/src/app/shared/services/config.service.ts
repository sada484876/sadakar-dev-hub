import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ConfigService {


  private config: any;

  constructor(private http: HttpClient) {}

  loadConfig() {
    return firstValueFrom(
      this.http.get('/assets/app-config.json')
    ).then(data => {
      this.config = data;
      console.log('Config Loaded:', this.config);
    });
  }

  get(key: string) {
    return this.config?.[key];
  }

}

import { Injectable } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class UtilService {

  constructor(
    private toastr: ToastrService,
    private router: Router
  ) { }

  navigate(path: string) {
    const vm = this;
    vm.router.navigate([path]);
  }

  success(message: string) {
    const vm = this;
    vm.toastr.success(message);
  }


  error(message: string) {
    const vm = this;
    vm.toastr.error(message);
  }

  warning(message: string) {
    const vm = this;
    vm.toastr.warning(message);
  }
}

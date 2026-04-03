import { Component, ElementRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { DataService } from '../../shared/services/data.service';
import { AuthService } from '../../shared/services/auth.service';
import { UtilService } from '../../shared/services/util.service';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  contact: string = '';
  otpSent: boolean = false;
  otp: string[] = ['', '', '', ''];
  otpVerified: boolean = false;
  userDetails: any;
  invalidOtp: boolean = false;
  @ViewChild('otp1', { static: false }) otp1!: ElementRef<HTMLInputElement>;

  constructor(
    private router: Router,
    private _data: DataService,
    private _auth: AuthService,
    private _util: UtilService
  ) {}

  moveNext(currentInput: any, nextInput: any) {
    const value = currentInput.value;
    // Accept only numbers
    if (!/^[0-9]$/.test(value)) {
      currentInput.value = '';
      return;
    }
    if (this.invalidOtp) {
        this.invalidOtp = false;
    }
    if (nextInput) {
      nextInput.focus();
    }
  }

  handleBackspace(event: any, prevInput: any, currentInput: any) {
    if (event.key === 'Backspace' && !currentInput.value && prevInput) {
      prevInput.focus();
    }
  }

  onSendOTP() {
    const vm = this;
    vm.otpSent = true;
    if (this.contact) {
      vm._data
        .postData('/api/auth/customer', { contact: vm.contact })
        .subscribe((res: any) => {
          if (res && !res.error) {
            const otp = res.data?.otp;
            this._util.success(`OTP Sent: ${otp}`);
            setTimeout(() => {
              if (this.otp1) {
                this.otp1.nativeElement.focus();
              }
            }, 50);
          } else {
          }
        });
    }
  }
  verifyOTP() {
    const vm = this;
    const payload = { contact: vm.contact, otp: vm.otp.join('') };

    vm._data.postData('/api/auth/verify-otp', payload).subscribe(
      (res: any) => {
        if (res.success) {
          vm.otpVerified = true;
          vm.invalidOtp = false;
          const userWithToken = {
            ...res.data,
            token: res.token,
          };
          this._auth.setUser(userWithToken);

          // navigate based on user type
          switch (userWithToken.type) {
            case 'admin':
              vm.router.navigate(['/admin']);
              break;

            case 'merchant':
              vm.router.navigate(['/merchant']);
              break;

            case 'customer':
            default:
              vm.router.navigate(['/layout']);
              break;
          }
        } else {
          vm.invalidOtp = true;
          console.log('OTP Invalid');
        }
      },
      (err: any) => {
        console.error(err);
      }
    );
  }

  onResetOTP() {
    this.contact = '';
    this.otpSent = false;
    this.otpVerified = false;
    this.otp = ['', '', '', ''];
    this.invalidOtp = false;
  }
  isOtpComplete(): boolean {
    return this.otp.every((digit) => digit && digit.trim() !== '');
  }
}

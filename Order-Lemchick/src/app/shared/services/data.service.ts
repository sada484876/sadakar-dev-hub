import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { catchError, map, retry, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DataService {

  serverUrl = environment.apiURL;

  constructor(
    private http: HttpClient
  ) { }

  getData(endPoint: string): any {
    const vm = this;
    return vm.http.get(vm.serverUrl + endPoint).pipe(
      retry(0),
      map(res => {
        return res;
      }),
      catchError(err => {
        return vm.handleError(err, vm);
      }));
  }

  postData(endPoint: string, data: any): any {
    const vm = this;
    return vm.http.post(vm.serverUrl + endPoint, data).pipe(
      retry(0),
      map(res => {
        return res;
      }),
      catchError(err => {
        return vm.handleError(err, vm);
      }));
  }

 // ✅ PUT (Update) request
  putData(endPoint: string, data: any): any {
    const vm = this;
    return vm.http.put(vm.serverUrl + endPoint, data).pipe(
      retry(0),
      map(res => res),
      catchError(err => vm.handleError(err, vm))
    );
  }

  // ✅ DELETE request
  deleteData(endPoint: string): any {
    const vm = this;
    return vm.http.delete(vm.serverUrl + endPoint).pipe(
      retry(0),
      map(res => res),
      catchError(err => vm.handleError(err, vm))
    );
  }


  // getDataNoToken(endPoint: string): any {
  //   const vm = this;
  //   return vm.http.get(vm.serverUrlNoToken + endPoint).pipe(
  //     retry(0),
  //     map(res => {
  //       return res;
  //     }),
  //     catchError(err => {
  //       return vm.handleError(err, vm);
  //     }));
  // }

  // postDataNoToken(endPoint: string, data: any): any {
  //   const vm = this;
  //   return vm.http.post(vm.serverUrlNoToken + endPoint, data).pipe(
  //     retry(0),
  //     map(res => {
  //       return res;
  //     }),
  //     catchError(err => {
  //       return vm.handleError(err, vm);
  //     }));
  // }

  handleError(error: HttpErrorResponse, vm: any): any {
    let errorMessage = 'Unknown error!';
    if (error.error instanceof ErrorEvent) {
      errorMessage = `Error: ${error.error.message}`;
    } else {
      errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
    }
    return throwError(errorMessage);
  }
}

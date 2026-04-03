import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { DataService } from '../../shared/services/data.service';
import { SetLocationComponent } from './set-location/set-location.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

declare const google: any;

@Component({
  selector: 'app-home',
  standalone: false,
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  categories: any[] = [];
  merchants: any[] = [];
  loading = true;

  userLocation: { lat: number; lng: number; address?: string } | null = null;

  constructor(private router: Router, 
    private _data: DataService,
    private modalService: NgbModal) {}

  ngOnInit(): void {
    // this.captureCurrentLocation();
    this.checkUserLocation();
  }

//   async captureCurrentLocation() {
//   const vm = this;

//   if (!navigator.geolocation) {
//     console.warn('Geolocation is not supported in this browser.');
//     return;
//   }

//   navigator.geolocation.getCurrentPosition(
//     (position) => {
//       const latitude = position.coords.latitude;
//       const longitude = position.coords.longitude;

//       console.log('Captured Coordinates:', latitude, longitude);

//       // Call your nearby merchants function
//       vm.getNearbyMerchants(latitude, longitude);

//       // Prepare request for Google reverse geocode
//       const reqObj = { lat: latitude, lng: longitude };

//       vm._data.postData('/googlemaps/reverse-geocode', reqObj)
//         .subscribe({
//           next: (res: any) => {
//             console.log('Reverse geocode response:', res);

//             // Check if Google API returned results
//             if (res && res.results && res.results.length > 0) {
//               const address = res.results[0].formatted_address || 'Unknown location';

//               const locationData = {
//                 lat: latitude,
//                 lng: longitude,
//                 address
//               };

//               // Save location in localStorage
//               localStorage.setItem('userLocation', JSON.stringify(locationData));

//               console.log('User Location:', locationData);
//             } else {
//               console.warn('No valid address received from backend');
//             }
//           },
//           error: (err: any) => {
//             console.error('Failed to fetch address from backend:', err);
//           }
//         });

//     },
//     (error) => {
//       console.error('Error getting location:', error.message);

//       switch (error.code) {
//         case error.PERMISSION_DENIED:
//           console.error('User denied the request for Geolocation.');
//           break;
//         case error.POSITION_UNAVAILABLE:
//           console.error('Location information is unavailable.');
//           break;
//         case error.TIMEOUT:
//           console.error('The request to get user location timed out.');
//           break;
//         default:
//           console.error('Unknown geolocation error.');
//       }
//     },
//     {
//       enableHighAccuracy: false,
//       timeout: 10000,
//       maximumAge: 0,
//     }
//   );
// }

checkUserLocation(): void {
    const savedLocation = localStorage.getItem('userLocation');

    if (savedLocation) {
      const location = JSON.parse(savedLocation) as {
        lat: number;
        lng: number;
        address?: string;
      };

      this.userLocation = location;
      this.getNearbyMerchants(location.lat, location.lng);
    } else {
      this.openLocationModal();
    }
  }

openLocationModal() {
    const modalRef = this.modalService.open(SetLocationComponent, {
      backdrop: 'static',
      keyboard: false,
      centered: true,
      size: 'sm'
    });

    modalRef.result.then((location) => {
      if (location) {
        localStorage.setItem('userLocation', JSON.stringify(location));
        this.userLocation = location;
        this.getNearbyMerchants(location.lat, location.lng);
      }
    }).catch(() => {});
  }

  getNearbyMerchants(latitude: number, longitude: number) {
  console.log("Sending to backend:", { latitude, longitude });
  this._data.postData('/api/auth/nearby-merchants', {
    lat: latitude,
    lng: longitude
  })
  .subscribe({
    next: (res: any) => {
    this.merchants = res.merchants || [];
    this.categories = res.categories || [];
    this.loading = false;
    console.log("Merhants",this.merchants);
    console.log("Categories",this.categories);

    },
    error: (err: any) => console.error('Error fetching nearby merchants:', err),
  });
}

viewCategory(category: any) {
  const stateData = { categoryId: category.id };
  this.router.navigate(['/layout/product-list'], { state: stateData });
}

}

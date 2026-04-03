import {
  Component,
  ElementRef,
  NgZone,
  OnInit,
  ViewChild,
} from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

declare const google: any;

@Component({
  selector: 'app-set-location',
  standalone: false,
  templateUrl: './set-location.component.html',
  styleUrl: './set-location.component.scss',
})
export class SetLocationComponent implements OnInit {
  @ViewChild('mapcontainer', { static: true })
  mapElement!: ElementRef;

  map!: any;
  marker!: any;

  typedLocation = '';
  suggestions: any[] = [];

  defaultCenter = { lat: 17.4007581, lng: 78.584894 };
  defaultZoom = 15;

  selectedLocation: {
    lat: number;
    lng: number;
    address?: string;
  } | null = null;

  constructor(public activeModal: NgbActiveModal, private ngZone: NgZone) {}

  ngOnInit(): void {
    this.initMap();
  }

  /* ---------------- MAP INIT ---------------- */
  initMap(): void {
    this.map = new google.maps.Map(this.mapElement.nativeElement, {
      center: this.defaultCenter,
      zoom: this.defaultZoom,
      disableDefaultUI: true,
      clickableIcons: false,
    });

    this.marker = new google.maps.Marker({
      map: this.map,
      position: this.defaultCenter,
      draggable: false,
    });

    this.setMarker(this.defaultCenter.lat, this.defaultCenter.lng);

    // this.map.addListener('click', (e: any) => {
    //   this.setMarker(e.latLng.lat(), e.latLng.lng());
    // });
    // this.marker.addListener('dragend', (e: any) => {
    //   this.setMarker(e.latLng.lat(), e.latLng.lng());
    // });

    this.map.addListener('idle', () => {
      const center = this.map.getCenter();
      if (center) {
        this.ngZone.run(() => {
          this.marker.setPosition(center);
          this.reverseGeocode(center.lat(), center.lng());
        });
      }
    });
  }

  /* ---------------- AUTOCOMPLETE ---------------- */
  onLocationInput(): void {
    if (!this.typedLocation || this.typedLocation.length < 3) {
      this.suggestions = [];
      return;
    }

    const service = new google.maps.places.AutocompleteService();

    service.getPlacePredictions(
      { input: this.typedLocation,
        componentRestrictions: { country: 'in' },
       },
      (predictions: any[]) => {
        this.ngZone.run(() => {
          this.suggestions = predictions || [];
        });
      }
    );
  }

  selectSuggestion(place: any): void {
    this.typedLocation = place.description;
    this.suggestions = [];

    const geocoder = new google.maps.Geocoder();
    geocoder.geocode({ placeId: place.place_id }, (res: any, status: any) => {
      if (status === 'OK' && res?.length) {
        const loc = res[0].geometry.location;
        this.setMarker(loc.lat(), loc.lng());
      }
    });
  }

  /* ---------------- MARKER ---------------- */
  setMarker(lat: number, lng: number): void {
    const pos = { lat, lng };

    this.marker.setPosition(pos);
    this.map.panTo(pos);

    this.reverseGeocode(lat, lng);
  }

  reverseGeocode(lat: number, lng: number): void {
    const geocoder = new google.maps.Geocoder();

    geocoder.geocode({ location: { lat, lng } }, (res: any, status: any) => {
      this.ngZone.run(() => {
        this.selectedLocation = {
          lat,
          lng,
          address:
            status === 'OK' && res?.length ? res[0].formatted_address : '',
        };
        console.log('selectedLocation (live):', this.selectedLocation);
      });
    });
  }

  /* ---------------- CONTROLS ---------------- */
  zoomIn(): void {
    this.map.setZoom(this.map.getZoom()! + 1);
  }

  zoomOut(): void {
    this.map.setZoom(this.map.getZoom()! - 1);
  }

  resetMap(): void {
    this.map.setCenter(this.defaultCenter);
    this.map.setZoom(this.defaultZoom);
    this.setMarker(this.defaultCenter.lat, this.defaultCenter.lng);
  }

  /* ---------------- CONFIRM ---------------- */
  confirmLocation(): void {
    if (!this.selectedLocation) return;

    this.activeModal.close(this.selectedLocation);
  }

  close(): void {
    this.activeModal.dismiss();
  }
}

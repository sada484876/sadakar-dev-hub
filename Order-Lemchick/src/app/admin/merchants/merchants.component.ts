import { Component } from '@angular/core';
import { DataService } from '../../shared/services/data.service';
import { UtilService } from '../../shared/services/util.service';
import Geohash from 'latlon-geohash';

declare var bootstrap: any;

@Component({
  selector: 'app-merchants',
  standalone: false,
  templateUrl: './merchants.component.html',
  styleUrl: './merchants.component.scss',
})
export class MerchantsComponent {
  merchants: any[] = [];
  categories: any[] = [];

  page = 1;
  limit = 10;
  total = 0;
  totalPages = 0;
  loading = false;

  contactError = '';
  isEdit = false;

  newMerchant: any = {
    type: 'merchant',
    name: '',
    contact: '',
    address: '',
    lat: '',
    lng: '',
    category: '',
  };

  selectedMerchant: any = {};

  constructor(
    private _data: DataService,
    private _util: UtilService
  ) {}

  ngOnInit(): void {
    this.fetchCategories();
    this.fetchMerchants();
  }

  fetchMerchants(page: number = this.page) {
    this.page = page;
    this.loading = true;

    const url = `/api/auth/allmerchants?_page=${this.page}&_limit=${this.limit}`;

    this._data.getData(url).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.merchants = res.data;
          this.total = res.total;
          this.totalPages = res.totalPages;
        }
        this.loading = false;
      },
      error: (err:any) => {
        console.error(err);
        this.loading = false;
      }
    });
  }

  nextPage() {
    if (this.page < this.totalPages) {
      this.fetchMerchants(this.page + 1);
    }
  }

  prevPage() {
    if (this.page > 1) {
      this.fetchMerchants(this.page - 1);
    }
  }


  validateContact(event: any) {
    const value = event.target.value.replace(/[^0-9]/g, '');
    this.newMerchant.contact = value.slice(0, 10);

    this.contactError =
      this.newMerchant.contact.length !== 10
        ? 'Contact number must be 10 digits'
        : '';
  }

  fetchCategories() {
    this._data.getData('/categories/categories-dropdown').subscribe(
      (res: any) => (this.categories = res.data || [])
    );
  }

  saveMerchant() {
    const { name, contact, address, lat, lng, category } = this.newMerchant;

    if (!name || !contact || !address || !lat || !lng || !category) {
      this._util.warning('All fields are mandatory');
      return;
    }

    const selectedCategory = this.categories.find(c => c.id === category);

    const latNum = +lat;
    const lngNum = +lng;

    const payload = {
      ...this.newMerchant,
      category: selectedCategory,
      coordinates: { lat: latNum, lng: lngNum },
      g: {
        geopoint: { lat: latNum, lng: lngNum },
        geohash: Geohash.encode(latNum, lngNum),
      },
    };

    const api = this.isEdit
      ? `/api/auth/update-user/${this.selectedMerchant.id}`
      : '/api/auth/customer';

    const req = this.isEdit
      ? this._data.putData(api, payload)
      : this._data.postData(api, payload);

    req.subscribe((res: any) => {
      if (res.success) {
        this._util.success(this.isEdit ? 'Updated' : 'Added');
        this.fetchMerchants(1);
        bootstrap.Modal.getInstance(
          document.getElementById('addMerchantModal')
        )?.hide();
        this.resetForm();
      }
    });
  }

  openEditModal(merchant: any) {
    this.isEdit = true;
    this.selectedMerchant = merchant;

    this.newMerchant = {
      ...merchant,
      lat: merchant.coordinates?._latitude,
      lng: merchant.coordinates?._longitude,
      category: merchant.category?.id,
    };

    new bootstrap.Modal(
      document.getElementById('addMerchantModal')
    ).show();
  }

  deleteMerchant(id: string) {
    if (!confirm('Delete this merchant?')) return;

    this._data.deleteData(`/api/auth/delete-user/${id}`).subscribe(() => {
      this._util.success('Deleted');
      this.fetchMerchants(this.page);
    });
  }

  resetForm() {
    this.isEdit = false;
    this.newMerchant = {
      type: 'merchant',
      name: '',
      contact: '',
      address: '',
      lat: '',
      lng: '',
      category: '',
    };
  }
}
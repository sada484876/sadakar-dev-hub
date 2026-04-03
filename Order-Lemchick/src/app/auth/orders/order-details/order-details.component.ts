import { Component, Input } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-order-details',
  standalone: false,
  templateUrl: './order-details.component.html',
  styleUrl: './order-details.component.scss'
})
export class OrderDetailsComponent {
  @Input() order: any;  // Pass the selected order here

  constructor(public activeModal: NgbActiveModal) {}

  formatDate(ts: any) {
  if (!ts) return '';

  if (ts.toDate) {
    return ts.toDate().toLocaleString();
  }
  if (ts._seconds) {
    const date = new Date(ts._seconds * 1000);
    return date.toLocaleString();
  }
  return new Date(ts).toLocaleString();
}

}

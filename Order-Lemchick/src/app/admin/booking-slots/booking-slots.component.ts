import { Component } from '@angular/core';
import { DataService } from '../../shared/services/data.service';
import { UtilService } from '../../shared/services/util.service';

@Component({
  selector: 'app-booking-slots',
  standalone: false,
  templateUrl: './booking-slots.component.html',
  styleUrl: './booking-slots.component.scss'
})
export class BookingSlotsComponent {

  form = {
  sameDayEnabled: false,
  sameDayStartTime: "",
  sameDayEndTime: "",
  sameDayCutoffMinutes: 30,
  sameDaySlotDuration: 30,

  scheduledEnabled: false,
  scheduledStartTime: "",
  scheduledEndTime: "",
  scheduledDays: 2,
  scheduledSlotDuration: 60
};


  constructor(private data: DataService,
    private util: UtilService
  ) {}

  ngOnInit() {
    this.loadSettings();
  }

loadSettings() {
  this.data.getData('/deliveryslots/slot-config').subscribe({
    next: (res: any) => {
      if (res && res.success) {
        this.form = { ...this.form, ...res.config };
      }
    },
    error: (err:any) => {
      console.error("Error loading settings:", err);
    }
  });
}

saveSettings() {
  this.data.postData('/deliveryslots/slot-config', this.form).subscribe({
    next: (res: any) => {
      if (res && res.success) {
        this.util.success("Settings updated successfully!");
      }
    },
    error: (err:any) => {
      console.error("Error saving settings:", err);
    }
  });
}



}

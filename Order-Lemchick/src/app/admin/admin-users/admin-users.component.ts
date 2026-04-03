import { Component } from '@angular/core';
import { DataService } from '../../shared/services/data.service';
import { UtilService } from '../../shared/services/util.service';

declare var bootstrap: any;

@Component({
  selector: 'app-admin-users',
  standalone: false,
  templateUrl: './admin-users.component.html',
  styleUrl: './admin-users.component.scss',
})
export class AdminUsersComponent {
  users: any[] = [];
  contactError = '';
  isEdit = false;
  currentUser: any = { contact: '', role: '', type: 'admin' };

  constructor(private _data: DataService, private _util: UtilService) {}

  ngOnInit(): void {
    this.fetchUsers();
  }

  /** ✅ Fetch all users */
  fetchUsers() {
    this._data.getData('/api/auth/alladmins').subscribe(
      (res: any) => {
        if (res.success) 
        // this.users = res.data;
        this.users = res.data.filter(
          (user: any) => user.role !== 'super_admin'
        );
      },
      (err:any) => console.error('Error fetching users', err)
    );
  }

  /** ✅ Validate contact field */
  validateContact(event: any) {
    const value = event.target.value.replace(/[^0-9]/g, '');
    this.currentUser.contact = value;
    if (value.length > 10) {
      this.contactError = 'Contact number cannot exceed 10 digits';
      this.currentUser.contact = value.slice(0, 10);
    } else if (value.length < 10 && value.length > 0) {
      this.contactError = 'Contact number must be 10 digits';
    } else {
      this.contactError = '';
    }
  }

  /** ✅ Open Add User Modal */
  openAddModal() {
    this.isEdit = false;
    this.contactError = '';
    this.currentUser = { contact: '', role: '', type: 'admin' };
    const modal = new bootstrap.Modal(document.getElementById('userModal'));
    modal.show();
  }

  /** ✅ Open Edit User Modal */
  openEditModal(user: any) {
    this.isEdit = true;
    this.contactError = '';
    this.currentUser = { ...user };
    const modal = new bootstrap.Modal(document.getElementById('userModal'));
    modal.show();
  }

  /** ✅ Add or Update User */
  saveUser() {
    if (!this.currentUser.contact || !this.currentUser.role) {
      this._util.warning('Contact and role are mandatory');
      return;
    }

    if (this.isEdit) {
      // 🔹 Update user
      this._data.putData(`/api/auth/update-user/${this.currentUser.id}`, this.currentUser).subscribe(
        (res: any) => {
          if (res.success) {
            this._util.success('User updated successfully');
            this.fetchUsers();
            this.closeModal();
          } else this._util.error(res.message);
        },
        () => this._util.error('Error updating user')
      );
    } else {
      // 🔹 Add user
      this._data.postData('/api/auth/customer', this.currentUser).subscribe(
        (res: any) => {
          if (res.message?.toLowerCase().includes('already exists')) {
            this._util.error('User already exists');
            return;
          }
          this._util.success('User added successfully');
          this.fetchUsers();
          this.closeModal();
        },
        () => this._util.error('Error adding user')
      );
    }
  }

  /** ✅ Delete user */
  deleteUser(id: string) {
    if (!confirm('Are you sure you want to delete this user?')) return;

    this._data.deleteData(`/api/auth/delete-user/${id}`).subscribe(
      (res: any) => {
        if (res.success) {
          this._util.success('User deleted successfully');
          this.fetchUsers();
        } else {
          this._util.error(res.message);
        }
      },
      () => this._util.error('Error deleting user')
    );
  }

  /** ✅ Close Modal */
  closeModal() {
    const modalEl = document.getElementById('userModal');
    const modal = bootstrap.Modal.getInstance(modalEl);
    modal?.hide();
  }
}
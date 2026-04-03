import { Component, OnInit } from '@angular/core';
import { DataService } from '../../shared/services/data.service';
import { UtilService } from '../../shared/services/util.service';

declare var bootstrap: any;

@Component({
  selector: 'app-categories',
  standalone: false,
  templateUrl: './categories.component.html',
  styleUrl: './categories.component.scss'
})
export class CategoriesComponent implements OnInit {

  categories: any[] = [];
  editMode = false;
  formData: any = { name: '', description: '', image: '', isActive: false };
  selectedCategoryId: string | null = null;
  selectedFile: File | null = null;

  // Pagination
  page = 1;
  limit = 10;
  totalPages = 1;

  constructor(private _data: DataService,
              private util: UtilService) {}

  ngOnInit(): void {
    this.fetchCategories();
  }

  fetchCategories(page: number = 1) {
    this._data.getData(`/categories/allcategories?_page=${page}&_limit=${this.limit}`)
      .subscribe((res: any) => {
        if (res.success) {
          this.categories = res.data || [];
          this.page = res.page;
          this.limit = res.limit;
          this.totalPages = res.totalPages;
          console.log("Categories Data",this.categories);
        }
      }, (err: any) => {
        console.error('Error fetching categories', err);
      });
  }

  nextPage() {
    if (this.page < this.totalPages) {
      this.fetchCategories(this.page + 1);
    }
  }

  prevPage() {
    if (this.page > 1) {
      this.fetchCategories(this.page - 1);
    }
  }

  openAddModal() {
    this.editMode = false;
    this.formData = { name: '', description: '', image: '', isActive: false };
    this.selectedCategoryId = null;
    this.selectedFile = null;
  }

  openEditModal(category: any) {
    this.editMode = true;
    this.selectedCategoryId = category.id;
    this.formData = {
      name: category.name,
      description: category.description || '',
      image: category.image || '',
      isActive: Boolean(category.isActive)
    };
    this.selectedFile = null;
  }

  saveCategory() {
    if (this.editMode) {
      this.updateCategory();
    } else {
      this.addCategory();
    }
  }

  
  addCategory() {
  const payload = {
    name: this.formData.name,
    description: this.formData.description,
    image: this.formData.image,
    isActive: this.formData.isActive
  };

  this._data.postData('/categories/addcategory', payload).subscribe(
    (res: any) => {
      if (res.success) {
        this.util.success("Category added successfully!");
        this.fetchCategories(this.page);
        this.closeModal();
      }
    },
    (err: any) => {
      console.error('Error adding category', err);
    }
  );
}


  updateCategory() {
    if (!this.selectedCategoryId) return;

    this._data.putData(`/categories/update/${this.selectedCategoryId}`, this.formData).subscribe(
      (res: any) => {
        if (res.success) {
          this.util.success("Category updated successfully!");
          this.fetchCategories(this.page);
          this.closeModal();
        }
      }, (err: any) => {
        console.error('Error updating category', err);
      }
    );
  }

  closeModal() {
    const modalElement = document.getElementById('categoryModal');
    if (modalElement) {
      const modalInstance = bootstrap.Modal.getInstance(modalElement);
      modalInstance?.hide();
    }
  }

  onFileSelected(event: any, type: string = 'categories') {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    this._data.postData(`/upload/${type}`, formData)
      .subscribe((res: any) => {
        if (res.success) {
          this.formData.image = res.url;
        }
      });
  }
}

import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastrService } from 'ngx-toastr';
import Swal from 'sweetalert2';
import { PageHeroComponent } from '../pagehero/pagehero.component';
import { ApiService } from '../../Services/apiservice/api.service';
import { Observable } from 'rxjs';

// Types
type TabType =
  | 'Country'
  | 'Province'
  | 'City'
  | 'Area'
  | 'Category'
  | 'SubCategory'
  | 'Type'
  | 'Tag';

@Component({
  selector: 'app-manage-data',
  standalone: true,
  imports: [CommonModule, PageHeroComponent],
  templateUrl: './managedata.component.html'
})
export class ManageDataComponent implements OnInit {

  apiService = inject(ApiService);
  toastr = inject(ToastrService);

  activeTab = signal<TabType>('Country');
  dataList = signal<any[]>([]);
  isLoading = false;

  ngOnInit() {
    this.loadData();
  }

  setTab(tab: TabType) {
    this.activeTab.set(tab);
    this.loadData();
  }

  // ---------------- LOAD ----------------
  loadData() {
    this.isLoading = true;
    const tab = this.activeTab();

    // Keeping your Observable pattern
    let request: Observable<any[]> | undefined;

    if (tab === 'Country') request = this.apiService.getCountries();
    else if (tab === 'Province') request = this.apiService.getAllProvinces();
    else if (tab === 'City') request = this.apiService.getAllCities();
    else if (tab === 'Area') request = this.apiService.getAllAreas();
    else if (tab === 'Category') request = this.apiService.getCategories();
    else if (tab === 'SubCategory') request = this.apiService.getAllSubCategories();
    else if (tab === 'Type') request = this.apiService.getTypes();
    else if (tab === 'Tag') request = this.apiService.getTags();

    request?.subscribe({
      next: (res) => {
        this.dataList.set(res);
        this.isLoading = false;
      },
      error: () => {
        this.toastr.error(`Failed to load ${tab} data`);
        this.isLoading = false;
      }
    });
  }

  async openAddModal() {
    const tab = this.activeTab();

    if (['Country', 'Category', 'Type', 'Tag'].includes(tab)) {
      
      const { value: name } = await Swal.fire({
        title: `Add New ${tab}`,
        input: 'text',
        inputPlaceholder: `Enter ${tab} Name`,
        showCancelButton: true,
        confirmButtonText: 'Save',
        confirmButtonColor: '#0d6efd',
        cancelButtonColor: '#6c757d',
        inputValidator: (value) => {
          if (!value) {
            return 'You must enter a name!';
          }
          return null;
        }
      });

      if (name) this.saveData(tab, { name });
    } 
    
    else {
      let parents: any[] = [];
      let parentLabel = '';

      if (tab === 'Province') {
        parents = await this.apiService.getCountries().toPromise() || [];
        parentLabel = 'Select Country';
      } else if (tab === 'City') {
        parents = await this.apiService.getAllProvinces().toPromise() || [];
        parentLabel = 'Select Province';
      } else if (tab === 'Area') {
        parents = await this.apiService.getAllCities().toPromise() || [];
        parentLabel = 'Select City';
      } else if (tab === 'SubCategory') {
        parents = await this.apiService.getCategories().toPromise() || [];
        parentLabel = 'Select Category';
      }

      // Block if no parents exist
      if (parents.length === 0) {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: `You must add a ${parentLabel.replace('Select ', '')} first!`,
        });
        return;
      }

      const options = parents.map(p => `<option value="${p.id}">${p.name}</option>`).join('');

      // ✅ HTML with Bootstrap Classes & VALIDATION
      const { value: formValues } = await Swal.fire({
        title: `Add ${tab}`,
        html: `
          <div class="text-start">
            <label class="form-label fw-bold small text-secondary">Name</label>
            <input id="swal-input1" class="form-control mb-3" placeholder="Enter Name">
            
            <label class="form-label fw-bold small text-secondary">${parentLabel}</label>
            <select id="swal-input2" class="form-select">
              <option value="" disabled selected>Choose...</option>
              ${options}
            </select>
          </div>
        `,
        focusConfirm: false,
        showCancelButton: true,
        confirmButtonColor: '#0d6efd',
        confirmButtonText: 'Save',
        // ✅ PRE-CONFIRM VALIDATION
        preConfirm: () => {
          const nameInput = document.getElementById('swal-input1') as HTMLInputElement;
          const parentSelect = document.getElementById('swal-input2') as HTMLSelectElement;

          const name = nameInput.value.trim();
          const parentId = parentSelect.value;

          if (!name) {
            Swal.showValidationMessage('Name is required!');
            return false;
          }
          if (!parentId) {
            Swal.showValidationMessage(`Please select a ${parentLabel.replace('Select ', '')}`);
            return false;
          }

          return [name, parentId];
        }
      });

      if (formValues) {
        const payload: any = { name: formValues[0] };
        const parentId = Number(formValues[1]);

        if (tab === 'Province') payload.countryId = parentId;
        if (tab === 'City') payload.provinceId = parentId;
        if (tab === 'Area') payload.cityId = parentId;
        if (tab === 'SubCategory') payload.advertisementCategoryId = parentId;

        this.saveData(tab, payload);
      }
    }
  }

  // ---------------- SAVE ----------------
  saveData(tab: TabType, payload: any) {
    // Keeping your Observable pattern
    let request: Observable<any> | undefined;

    if (tab === 'Country') request = this.apiService.createCountry(payload);
    else if (tab === 'Province') request = this.apiService.createProvince(payload);
    else if (tab === 'City') request = this.apiService.createCity(payload);
    else if (tab === 'Area') request = this.apiService.createCityArea(payload);
    else if (tab === 'Category') request = this.apiService.createCategory(payload);
    else if (tab === 'SubCategory') request = this.apiService.createSubCategory(payload);
    else if (tab === 'Type') request = this.apiService.addType(payload);
    else if (tab === 'Tag') request = this.apiService.addTag(payload);

    request?.subscribe({
      next: () => {
        this.toastr.success(`${tab} added successfully!`);
        this.loadData();
      },
      error: (err) => {
        console.error(err);
        this.toastr.error(err.error?.message || `Failed to add ${tab}`);
      }
    });
  }

  // ---------------- DELETE ----------------
  deleteItem(id: number) {
    const tab = this.activeTab();
    
    // Keeping your Observable pattern
    let request: Observable<any> | undefined;

    if (tab === 'Country') request = this.apiService.deleteCountry(id);
    else if (tab === 'Province') request = this.apiService.deleteProvince(id);
    else if (tab === 'City') request = this.apiService.deleteCity(id);
    else if (tab === 'Area') request = this.apiService.deleteCityArea(id);
    else if (tab === 'Category') request = this.apiService.deleteCategory(id);
    else if (tab === 'SubCategory') request = this.apiService.deleteSubCategory(id);
    else if (tab === 'Type') request = this.apiService.deleteType(id);
    else if (tab === 'Tag') request = this.apiService.deleteTag(id);

    Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d'
    }).then(res => {
      if (res.isConfirmed) {
        request?.subscribe({
          next: () => {
            this.dataList.update(list => list.filter(i => i.id !== id));
            this.toastr.success('Deleted successfully');
          },
          error: () => this.toastr.error('Delete failed. Item might be in use.')
        });
      }
    });
  }
}
import { Component, EventEmitter, Input, OnInit, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../Services/apiservice/api.service';
import { AuthService } from '../../Services/authenticationservice/authservice.service';
import { ToastrService } from 'ngx-toastr';

// Models
import { 
  AdvertisementCategory, 
  AdvertisementSubCategory, 
  AdvertisementType, 
  AdvertisementTag 
} from '../../models/pakclassified/pakclassified.models';
import { City, CityArea } from '../../models/location/location.models';

@Component({
  selector: 'app-post-ad',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './post-advertisement.component.html',
  styleUrls: ['./post-advertisement.component.css']
})
export class PostAdComponent implements OnInit {

  private toastr = inject(ToastrService);
  private apiService = inject(ApiService);
  private authService = inject(AuthService);
  
  @Output() close = new EventEmitter<void>();
  @Input() dataToEdit: any = null; 

  // Data Containers
  categories: AdvertisementCategory[] = [];
  subCategories: AdvertisementSubCategory[] = [];
  cities: City[] = [];
  cityAreas: CityArea[] = [];
  types: AdvertisementType[] = [];

  // Form Data
  adData = {
    name: '',
    description: '',
    price: null as number | null,
    startsOn: new Date().toISOString().split('T')[0],
    endsOn: '',
    categoryId: '',     
    subCategoryId: '',  
    cityId: '',         
    cityAreaId: '',     
    typeId: '',         
    tagIds: [] as number[] 
  };

  // Image State
  selectedFiles: File[] = [];         
  existingImages: any[] = [];         
  removeImageIds: number[] = [];      

  // Tag Logic
  searchQuery: string = ''; 
  showSuggestions: boolean = false;
  availableTags: AdvertisementTag[] = [];
  filteredTags: AdvertisementTag[] = [];
  selectedTagsDisplay: AdvertisementTag[] = [];
  
  backendUrl = 'https://localhost:7141/'; 

  ngOnInit() {
    this.loadInitialData();
  }

  loadInitialData() {
    this.apiService.getCategories().subscribe((res: any) => {
      this.categories = res.$values || res;
      if (this.dataToEdit) this.patchEditData(); 
    });

    this.apiService.getAllCities().subscribe((res: any) => this.cities = res.$values || res);
    this.apiService.getTypes().subscribe((res: any) => this.types = res.$values || res);
    this.apiService.getTags().subscribe((res: any) => this.availableTags = res.$values || res);
  }

  patchEditData() {
    const data = this.dataToEdit;
    
    this.adData.name = data.name;
    this.adData.description = data.description;
    this.adData.price = data.price;
    this.adData.startsOn = data.startsOn ? data.startsOn.split('T')[0] : '';
    this.adData.endsOn = data.endsOn ? data.endsOn.split('T')[0] : '';
    this.adData.typeId = data.typeId || data.type?.id || data.TypeId || '';

    const cityId = data.cityArea?.cityId || data.CityArea?.CityId;
    const areaId = data.cityAreaId || data.cityArea?.id;

    if (cityId) {
      this.adData.cityId = cityId;
      this.apiService.getCityAreasByCity(cityId).subscribe((res: any) => {
        this.cityAreas = res.$values || res;
        this.adData.cityAreaId = areaId; 
      });
    }

    const catId = data.subCategory?.advertisementCategoryId || data.SubCategory?.AdvertisementCategoryId;
    const subCatId = data.subCategoryId || data.subCategory?.id;

    if (catId) {
      this.adData.categoryId = catId;
      this.apiService.getSubCategoriesByCategory(catId).subscribe((res: any) => {
        this.subCategories = res.$values || res;
        this.adData.subCategoryId = subCatId; 
      });
    }

    if (data.tags) {
        const tags = data.tags.$values || data.tags; 
        this.selectedTagsDisplay = tags;
        this.adData.tagIds = tags.map((t: any) => t.id);
    }

    if (data.images) {
      this.existingImages = data.images.$values || data.images;
    }
  }

  // Tags & Images Logic
  filterTags() {
    const query = this.searchQuery.toLowerCase().trim();
    if (query.length > 0) {
      this.filteredTags = this.availableTags.filter(t => 
        t.name.toLowerCase().includes(query) && !this.adData.tagIds.includes(t.id)
      );
      this.showSuggestions = true;
    } else {
      this.showSuggestions = false;
    }
  }

  addTag(tag: AdvertisementTag) {
    this.selectedTagsDisplay.push(tag);
    this.adData.tagIds.push(tag.id);
    this.searchQuery = '';
    this.showSuggestions = false;
  }

  removeTag(index: number) {
    const removedTag = this.selectedTagsDisplay[index];
    this.selectedTagsDisplay.splice(index, 1);
    this.adData.tagIds = this.adData.tagIds.filter(id => id !== removedTag.id);
  }

  onFileSelected(event: any) {
    if (event.target.files) {
      const newFiles = event.target.files;
      for (let i = 0; i < newFiles.length; i++) {
        const file = newFiles[i];
        const exists = this.selectedFiles.some(f => f.name === file.name && f.size === file.size);
        if (!exists) this.selectedFiles.push(file);
      }
    }
  }

  removeNewImage(index: number) { this.selectedFiles.splice(index, 1); }

  removeExistingImage(index: number) {
    const img = this.existingImages[index];
    this.removeImageIds.push(img.id); 
    this.existingImages.splice(index, 1); 
  }

  // Submission
  onSubmit() {
    const currentUser = this.authService.currentUser();
    if (!currentUser) {
        this.toastr.error("Session expired. Please login again.", "Auth Error");
        return;
    }

    const formData = new FormData();
    if (this.dataToEdit) formData.append('Id', this.dataToEdit.id.toString());
    formData.append('Name', this.adData.name);
    formData.append('Description', this.adData.description || ''); 
    formData.append('Price', this.adData.price?.toString() || '0');
    formData.append('StartsOn', this.adData.startsOn);
    
    const endDate = this.adData.endsOn ? this.adData.endsOn : new Date(new Date().setDate(new Date().getDate() + 30)).toISOString().split('T')[0];
    formData.append('EndsOn', endDate);
    
    if(!this.adData.subCategoryId || !this.adData.cityAreaId || !this.adData.typeId) {
        this.toastr.warning("Please select Category, Location, and Type.", "Missing Fields");
        return;
    }

    if(this.adData.subCategoryId) formData.append('SubCategoryId', this.adData.subCategoryId.toString());
    if(this.adData.cityAreaId) formData.append('CityAreaId', this.adData.cityAreaId.toString());
    if(this.adData.typeId) formData.append('TypeId', this.adData.typeId.toString());
    formData.append('StatusId', '1'); 
    formData.append('PostedById', currentUser.id.toString()); 

    this.adData.tagIds.forEach(id => formData.append('TagIds', id.toString()));
    this.removeImageIds.forEach(id => formData.append('RemoveImageIds', id.toString()));

    const imageKey = this.dataToEdit ? 'NewImages' : 'Images';
    this.selectedFiles.forEach(file => formData.append(imageKey, file, file.name));

    if (this.dataToEdit) {
      this.apiService.updateAdvertisement(formData).subscribe({
        next: () => this.handleSuccess('Updated Successfully!'),
        error: (err) => this.handleError(err)
      });
    } else {
      this.apiService.postAdvertisement(formData).subscribe({
        next: () => this.handleSuccess('Posted Successfully!'),
        error: (err) => this.handleError(err)
      });
    }
  }

  onCategoryChange() {
    if (this.adData.categoryId) {
      this.apiService.getSubCategoriesByCategory(Number(this.adData.categoryId)).subscribe((res: any) => {
        this.subCategories = res.$values || res;
      });
      if (!this.dataToEdit) this.adData.subCategoryId = '';
    }
  }

  onCityChange() {
    if (this.adData.cityId) {
      this.apiService.getCityAreasByCity(Number(this.adData.cityId)).subscribe((res: any) => {
        this.cityAreas = res.$values || res;
      });
      if (!this.dataToEdit) this.adData.cityAreaId = '';
    }
  }

  getImageUrl(path: string): string {
    if (!path) return '';
    if (path.startsWith('http')) return path;
    return this.backendUrl + path;
  }

  private handleSuccess(msg: string) {
    this.toastr.success(msg, 'Success'); 
    // ✅ FIXED: Removed window.location.reload()
    // Just emit close. The parent component will re-fetch the data.
    this.close.emit();
  }

  private handleError(err: any) {
    console.error(err);
    if (err.error && err.error.errors) {
        const errors = err.error.errors;
        for (const key in errors) {
             this.toastr.error(errors[key][0], key);
        }
    } else {
        this.toastr.error(err.error?.message || 'Operation failed.', 'Error');
    }
  }

  closeModal() { this.close.emit(); }
  hideSuggestions() { setTimeout(() => this.showSuggestions = false, 200); }
}
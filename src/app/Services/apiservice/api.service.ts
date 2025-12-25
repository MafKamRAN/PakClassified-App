import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs'; 
import { environment } from '../../environments/environment.development';

// MODELS
import { Country, Province, City, CityArea } from '../../models/location/location.models';
import { 
  AdvertisementRead, 
  AdvertisementCategory, 
  AdvertisementSubCategory, 
  AdvertisementType, 
  AdvertisementTag,
  AdvertisementStatus,
  AdvertisementImage
} from '../../models/pakclassified/pakclassified.models';
import { Role, User } from '../../models/userentities/userentities.models';
import { LogInModel, SignUpModel } from '../../models/Auth/auth.model';

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  private http = inject(HttpClient);
  // Base URL: ttps://pakclassified-api.runasp.net/api
  private baseUrl = environment.apiUrl; 

  // ==========================================================
  // 🟢 0. GLOBAL DATA CLEANER (Recursive)
  // ==========================================================
  // This removes "$values" wrappers from the User -> Ads -> Images automatically
  private cleanData(data: any): any {
    if (!data) return data;

    // 1. If it's a wrapper object, extract the array and clean its items
    if (data.$values) {
      return data.$values.map((item: any) => this.cleanData(item));
    }

    // 2. If it's a standard array, clean each item
    if (Array.isArray(data)) {
      return data.map((item: any) => this.cleanData(item));
    }

    // 3. If it's an object, clean each property value
    if (typeof data === 'object') {
      const cleanedObj: any = {};
      for (const key in data) {
        if (Object.prototype.hasOwnProperty.call(data, key)) {
          cleanedObj[key] = this.cleanData(data[key]);
        }
      }
      return cleanedObj;
    }

    // 4. Primitive values
    return data;
  }

  // ==========================================================
  // 🟢 1. LOCATION SERVICES
  // ==========================================================

  // --- COUNTRY ---
  getCountries(): Observable<Country[]> {
    return this.http.get<Country[]>(`${this.baseUrl}/v1/Country`).pipe(map(res => this.cleanData(res)));
  }
  getCountryById(id: number): Observable<Country> {
    return this.http.get<Country>(`${this.baseUrl}/v1/Country/Country/${id}`);
  }
  createCountry(data: Country): Observable<any> {
    return this.http.post(`${this.baseUrl}/v1/Country`, data);
  }
  updateCountry(id: number, data: Country): Observable<any> {
    return this.http.put(`${this.baseUrl}/v1/Country/${id}`, data);
  }
  deleteCountry(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/v1/Country/${id}`);
  }

  // --- PROVINCE ---
  getAllProvinces(): Observable<Province[]> {
    return this.http.get<Province[]>(`${this.baseUrl}/v1/Province`).pipe(map(res => this.cleanData(res)));
  }
  getProvincesByCountry(countryId: number): Observable<Province[]> {
    return this.getAllProvinces().pipe(
      map((items: any[]) => items.filter((p: any) => p.countryId == countryId))
    );
  }
  createProvince(data: Province): Observable<any> {
    return this.http.post(`${this.baseUrl}/v1/Province`, data);
  }
  updateProvince(id: number, data: Province): Observable<any> {
    return this.http.put(`${this.baseUrl}/v1/Province/${id}`, data);
  }
  deleteProvince(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/v1/Province/${id}`);
  }

  // --- CITY ---
  getAllCities(): Observable<City[]> {
    return this.http.get<City[]>(`${this.baseUrl}/v1/City`).pipe(map(res => this.cleanData(res)));
  }
  getCitiesByProvince(provinceId: number): Observable<City[]> {
    return this.getAllCities().pipe(
      map((items: any[]) => items.filter((c: any) => c.provinceId == provinceId))
    );
  }
  createCity(data: City): Observable<any> { // Used by Admin Panel
    return this.http.post(`${this.baseUrl}/v1/City`, data);
  }
  addCity(data: any) { return this.createCity(data); } // Alias for Manage Data Component
  
  updateCity(id: number, data: City): Observable<any> {
    return this.http.put(`${this.baseUrl}/v1/City/City/${id}`, data);
  }
  deleteCity(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/v1/City/${id}`);
  }

  // --- CITY AREA ---
  getAllCityAreas(): Observable<CityArea[]> {
    return this.http.get<CityArea[]>(`${this.baseUrl}/v1/CityArea`).pipe(map(res => this.cleanData(res)));
  }
  getAllAreas() { return this.getAllCityAreas(); } // Alias
  
  getCityAreasByCity(cityId: number): Observable<CityArea[]> {
    return this.getAllCityAreas().pipe(
      map((items: any[]) => items.filter((a: any) => a.cityId == cityId))
    );
  }
  createCityArea(data: CityArea): Observable<any> {
    return this.http.post(`${this.baseUrl}/v1/CityArea`, data);
  }
  addArea(data: any) { return this.createCityArea(data); } // Alias
  
  updateCityArea(id: number, data: CityArea): Observable<any> {
    return this.http.put(`${this.baseUrl}/v1/CityArea/${id}`, data);
  }
  deleteCityArea(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/v1/CityArea/${id}`);
  }
  deleteArea(id: number) { return this.deleteCityArea(id); } // Alias

  // ==========================================================
  // 🟢 2. LOOKUPS & CATEGORIES
  // ==========================================================

  // --- CATEGORIES ---
  getCategories(): Observable<AdvertisementCategory[]> {
    return this.http.get<AdvertisementCategory[]>(`${this.baseUrl}/v1/AdvertisementCategory`).pipe(map(res => this.cleanData(res)));
  }
  getAllCategories() { return this.getCategories(); } // Alias

  createCategory(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/v1/AdvertisementCategory`, data);
  }
  addCategory(data: any) { return this.createCategory(data); } // Alias

  updateCategory(id: number, data: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/v1/AdvertisementCategory/${id}`, data);
  }
  deleteCategory(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/v1/AdvertisementCategory/${id}`);
  }

  // --- SUBCATEGORIES ---
  getAllSubCategories(): Observable<AdvertisementSubCategory[]> {
    return this.http.get<AdvertisementSubCategory[]>(`${this.baseUrl}/v1/AdvertisementSubCategory`).pipe(map(res => this.cleanData(res)));
  }
  
  getSubCategoriesByCategory(categoryId: number): Observable<AdvertisementSubCategory[]> {
    return this.getAllSubCategories().pipe(
      map((items: any[]) => items.filter((s: any) => s.advertisementCategoryId == categoryId || s.advertisementCatgeoryId == categoryId))
    );
  }
  
  createSubCategory(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/v1/AdvertisementSubCategory`, data);
  }
  addSubCategory(data: any) { return this.createSubCategory(data); } // Alias

  updateSubCategory(id: number, data: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/v1/AdvertisementSubCategory/${id}`, data);
  }
  deleteSubCategory(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/v1/AdvertisementSubCategory/${id}`);
  }

  // --- TYPES (Buy, Rent, etc.) ---
  getTypes(): Observable<AdvertisementType[]> {
    return this.http.get<AdvertisementType[]>(`${this.baseUrl}/v1/AdvertisementType`).pipe(map(res => this.cleanData(res)));
  }
  getAllTypes() { return this.getTypes(); } // Alias

  addType(data: any): Observable<any> {
    // ✅ FIX: Use correct v1 URL
    return this.http.post(`${this.baseUrl}/v1/AdvertisementType`, data);
  }
  deleteType(id: number): Observable<any> {
    // ✅ FIX: Use correct v1 URL
    return this.http.delete(`${this.baseUrl}/v1/AdvertisementType/${id}`);
  }

  // --- TAGS (Featured, Urgent, etc.) ---
  getTags(): Observable<AdvertisementTag[]> {
    return this.http.get<AdvertisementTag[]>(`${this.baseUrl}/v1/AdvertisementTag`).pipe(map(res => this.cleanData(res)));
  }
  getAllTags() { return this.getTags(); } // Alias

  addTag(data: any): Observable<any> {
    // ✅ FIX: Use correct v1 URL
    return this.http.post(`${this.baseUrl}/v1/AdvertisementTag`, data);
  }
  deleteTag(id: number): Observable<any> {
    // ✅ FIX: Use correct v1 URL
    return this.http.delete(`${this.baseUrl}/v1/AdvertisementTag/${id}`);
  }

  // --- STATUS ---
  getStatuses(): Observable<AdvertisementStatus[]> {
    return this.http.get<AdvertisementStatus[]>(`${this.baseUrl}/v1/AdvertisementStatus`).pipe(map(res => this.cleanData(res)));
  }

  // ==========================================================
  // 🟢 3. ADVERTISEMENTS
  // ==========================================================

  getListings(typeName?: string): Observable<AdvertisementRead[]> {
    let url = `${this.baseUrl}/v1/Advertisement`;
    
    // Check if a filter was provided
    if (typeName) {
      url += `?typeName=${typeName}`;
    }

    return this.http.get<AdvertisementRead[]>(url)
      .pipe(map(res => this.cleanData(res))); 
  }

  getAdById(id: number): Observable<AdvertisementRead> {
    return this.http.get<AdvertisementRead>(`${this.baseUrl}/v1/Advertisement/Advertisement/${id}`)
      .pipe(map(res => this.cleanData(res)));
  }

  postAdvertisement(formData: FormData): Observable<any> {
    return this.http.post(`${this.baseUrl}/v1/Advertisement/create`, formData);
  }

  updateAdvertisement(formData: FormData): Observable<any> {
    return this.http.put(`${this.baseUrl}/v1/Advertisement/update`, formData);
  }

  patchAdvertisement(id: number, formData: FormData): Observable<any> {
    return this.http.patch(`${this.baseUrl}/v1/Advertisement/${id}`, formData);
  }

  deleteAdvertisement(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/v1/Advertisement/${id}`);
  }
  renewAdvertisement(id: number) {
  // Adjust the endpoint URL to match your backend
  return this.http.post(`${this.baseUrl}/Advertisement/Renew/${id}`, {});
}

  getAdImages(): Observable<AdvertisementImage[]> {
    return this.http.get<AdvertisementImage[]>(`${this.baseUrl}/v1/AdvertisementImage`).pipe(map(res => this.cleanData(res)));
  }
  deleteAdImage(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/v1/AdvertisementImage/${id}`);
  }

  // ==========================================================
  // 🟢 4. USER ENTITIES
  // ==========================================================

  getAllUsers(): Observable<User[]> { 
    return this.getUsers();
  }

  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.baseUrl}/v1/User`).pipe(map(res => this.cleanData(res)));
  }

  getUserById(id: number): Observable<User> {
    return this.http.get<User>(`${this.baseUrl}/v1/User/${id}`).pipe(
      map(res => this.cleanData(res)) // ✅ Automatically unwraps Ads AND Images
    );
  }

  createUser(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/v1/User`, data);
  }
  updateUser(id: number, data: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/v1/User/${id}`, data);
  }
  deleteUser(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/v1/User/${id}`);
  }

  getRoles(): Observable<Role[]> {
    return this.http.get<Role[]>(`${this.baseUrl}/v1/Role`).pipe(map(res => this.cleanData(res)));
  }
  getRoleById(id: number): Observable<Role> {
    return this.http.get<Role>(`${this.baseUrl}/v1/Role/Roles/${id}`);
  }
  createRole(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/v1/Role`, data);
  }
  updateRole(id: number, data: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/v1/Role/${id}`, data);
  }
  deleteRole(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/v1/Role/${id}`);
  }

  // ==========================================================
  // 🟢 5. AUTHENTICATION
  // ==========================================================

  login(credentials: LogInModel): Observable<any> {
    // Ensuring specific URL for login as requested previously
    return this.http.post<any>(`https://pakclassified-api.runasp.net/api/Auth/Signin`, credentials);
  }

  signup(model: FormData | SignUpModel) {
    // Ensuring consistent Auth URL
    return this.http.post(`${this.baseUrl}/Auth/Signup`, model);
  }
}
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
// import { AuthService } from './auth.service';

interface  Allocation {
    devicename: string;
    type: string;
    modalno: string;
    department: string;
    empCode: string;
    empName: string;
    assignDate:string;
    status:string;
    remarks:string;
  }

  
@Injectable({
    providedIn: 'root'
})
export class AllocationService {
    // private baseUrl = 'http://localhost:5000/api/allocations';
    private baseUrl =  environment.apiUrl + 'allocations'
    
    constructor(private http: HttpClient) {}

    // getAssets() {
    //     return this.http.get(this.baseUrl, { headers: { Authorization: this.authService.getToken() } });
    // }
    getAll() {
        return this.http.get(this.baseUrl);
    }

  getById(id: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/${id}`);
  }

    createAllocate(allocate: Allocation): Observable<Allocation> {
        return this.http.post<Allocation>(`${this.baseUrl}`, allocate);
    }
    // addAsset(asset) {
    //     return this.http.post(this.baseUrl, asset, { headers: { Authorization: this.authService.getToken() } });
    // }

    updateAllocate(id: any, employee:any) {
        return this.http.post(`${this.baseUrl}/${id}`, employee);
    }

      deleteAllocate(id:any) {
        return this.http.delete(`${this.baseUrl}/${id}`);
    }

    // deleteAsset(id) {
    //     return this.http.delete(`${this.baseUrl}/${id}`, { headers: { Authorization: this.authService.getToken() } });
    // }
}

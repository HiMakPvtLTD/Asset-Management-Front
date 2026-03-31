import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
// import { AuthService } from './auth.service';

export interface Assign {
    emp_id: number;
    asset_id: number;
    assign_date: Date;
    assign_by: string;
    status: string;
    remark: string;
    update_by: string;
    updated_date?: Date; 
    device_ip?: string;
    device_mac?: string;
    wifi_ip?: string;
    wifi_mac?: string;
  }
  

  
@Injectable({
    providedIn: 'root'
})
export class AssignService {
    private baseUrl =  environment.apiUrl + 'assign'
    
    constructor(private http: HttpClient) {}


    getAllAssignAssets() {
        return this.http.get(`${this.baseUrl}/getAllAssignAssets`);
    }

    getAllLogsReport() {
        return this.http.get(`${this.baseUrl}/log-report`);
    }

    // getAll(id: number): Observable<any[]> {
    //     return this.http.get<any[]>(`${this.baseUrl}/${id}`);
    //   }
      getAll(empId: number): Observable<any> {
        return this.http.get(`${this.baseUrl}?id=${empId}`);
      }
    //   getById(id: string): Observable<any> {
    //     return this.http.get<any>(`${this.baseUrl}/${id}`);
    //   }

    createAssign(assignmentData: Assign): Observable<Assign> {
        return this.http.post<Assign>(`${this.baseUrl}`, assignmentData);
    }
    // addAsset(asset) {
    //     return this.http.post(this.baseUrl, asset, { headers: { Authorization: this.authService.getToken() } });
    // }

    updateAssign(id: any, status:any) {
        return this.http.post(`${this.baseUrl}/${id}`, status);
    }

    updateAssignAsset(id: any, item:any) {
        return this.http.post(`${this.baseUrl}/update/${id}`, item);
    }

    //   deleteAllocate(id:any) {
    //     return this.http.delete(`${this.baseUrl}/${id}`);
    // }

    // deleteAsset(id) {
    //     return this.http.delete(`${this.baseUrl}/${id}`, { headers: { Authorization: this.authService.getToken() } });
    // }
}

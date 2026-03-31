import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class VehicleRequisitionService {
 
private baseUrl = environment.apiUrl + 'vehicle'

  constructor(private http: HttpClient) {}

  getVehicleRequestData() {
    return this.http.get(`${this.baseUrl}`);
  }

  getVehicleDataByUserID(userId:any) {
    return this.http.get(`${this.baseUrl}/vehicles/${userId}`);
  }

  getReason(){
    return this.http.get(`${this.baseUrl}/reason`)
  }

  getVehicleType(){
    return this.http.get(`${this.baseUrl}/vehicle-type`)
  }

  getCutomerFromSQL(){
    return this.http.get(`${this.baseUrl}/customer`)
  }

  getProjectFromSQL(){
    return this.http.get(`${this.baseUrl}/project`)
  }

  createRequisition(data: any): Observable<any> {
    return this.http.post(this.baseUrl, data);
  }

    updateRequisition(id: number, data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/${id}`, data);
  }

  deleteRequisition(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }

}

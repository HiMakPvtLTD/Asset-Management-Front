import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
// import { AuthService } from './auth.service';

interface Asset {
    username: string;
    type: string;
    modalNo: string;
    itemSerialNo: string;
    serviceTypeNo: string;
    device_ip: string;
    device_mak: string;
    purchase_date: string;
    assign_date: string;
    remark: string;
    emp_code: string;
    status: string;
  }

@Injectable({
    providedIn: 'root'
})
export class AssetService {
    // private baseUrl = 'http://localhost:5000/api/assets';
    private baseUrl = environment.apiUrl + 'assets'

    constructor(private http: HttpClient) {}

    // getAssets() {
    //     return this.http.get(this.baseUrl, { headers: { Authorization: this.authService.getToken() } });
    // }
    getAssets() {
        return this.http.get(this.baseUrl);
    }

    getDashboardCount() {
        return this.http.get(this.baseUrl+'/dashboardcount');
    }
    createAsset(asset: Asset): Observable<Asset> {
        return this.http.post<Asset>(`${this.baseUrl}`, asset);
    }
 
    updateAsset(id:any, asset:any) {
        return this.http.post(`${this.baseUrl}/${id}`, asset );
    }
    deleteAsset(id:any) {
        return this.http.delete(`${this.baseUrl}/${id}`);
    }
   
    // addAsset(asset) {
    //     return this.http.post(this.baseUrl, asset, { headers: { Authorization: this.authService.getToken() } });
    // }

    // deleteAsset(id) {
    //     return this.http.delete(`${this.baseUrl}/${id}`, { headers: { Authorization: this.authService.getToken() } });
    // }
}

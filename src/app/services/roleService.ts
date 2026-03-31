import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
// import { AuthService } from './auth.service';

interface Role{
    role:string;
  }
 
@Injectable({
    providedIn: 'root'
})
export class RoleService {
    
    private baseUrl = environment.apiUrl + 'roles'

    constructor(private http: HttpClient) {}

    getAllRoles() {
        return this.http.get(`${this.baseUrl}`);
    }

    createRole(role: Role): Observable<Role> {
        return this.http.post<Role>(`${this.baseUrl}`, role);
    }

    updateRole(id:any, role:any) {
        return this.http.post(`${this.baseUrl}/${id}`, role );
    }

    deleteRole(id:any) {
        return this.http.delete(`${this.baseUrl}/${id}`);
    }

    // deleteAsset(id) {
    //     return this.http.delete(`${this.baseUrl}/${id}`, { headers: { Authorization: this.authService.getToken() } });
    // }

    // updateRoleNavigation(roleId: number,userId:number, navigationData: any[]): Observable<any> {
    //     return this.http.post<any>(`${this.baseUrl}/${roleId}/navigation`, {userId,navigationData});
    // }
    updateRoleNavigation(roleId: number, userId: number, navigationData: any[]): Observable<any> {
        return this.http.post<any>(`${this.baseUrl}/${roleId}/${userId}/navigation`,  navigationData );
    }
}

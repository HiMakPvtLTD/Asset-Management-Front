import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
// import { AuthService } from './auth.service';

interface Department{
    department:string;
    prefix_code:string;
  }
  
@Injectable({
    providedIn: 'root'
})
export class DepartmentService {
    // private baseUrl = 'http://localhost:5000/api/types';
    private baseUrl = environment.apiUrl + 'departments'

    constructor(private http: HttpClient) {}

   
    getDepartments() {
        return this.http.get(`${this.baseUrl}`);
    }
    
    getEmpDepartments(employeeId: string): Observable<Department[]> {
        return this.http.get<Department[]>(`${this.baseUrl}/employeeWise?employeeId=${employeeId}`);
    }
    
    
    createDepartment(department: Department): Observable<Department> {
        return this.http.post<Department>(`${this.baseUrl}`, department);
    }

    updateDepartment(department_id:any, department:any) {
        return this.http.post(`${this.baseUrl}/${department_id}`, department );
    }

    deleteDepartment(department_id:any) {
        return this.http.delete(`${this.baseUrl}/${department_id}`);
    }

    // deleteAsset(id) {
    //     return this.http.delete(`${this.baseUrl}/${id}`, { headers: { Authorization: this.authService.getToken() } });
    // }
}

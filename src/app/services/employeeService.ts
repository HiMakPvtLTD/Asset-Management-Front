import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
// import { AuthService } from './auth.service';

interface Employee {
    firstname: string;
    department: string;
    emp_code: string;
    email: string;
    mobile: string;
   // role:number;
}

  
@Injectable({
    providedIn: 'root'
})
export class EmployeeService {
    // private baseUrl = 'http://localhost:5000/api/employees';
    private baseUrl =  environment.apiUrl + 'employees'

    constructor(private http: HttpClient) {}

    // getAssets() {
    //     return this.http.get(this.baseUrl, { headers: { Authorization: this.authService.getToken() } });
    // }
    
  getEmployees(): Observable<Employee[]> {
    return this.http.get<Employee[]>(this.baseUrl);
  }

   getEmployeesIT(): Observable<Employee[]> {
    return this.http.get<Employee[]>(this.baseUrl+'/IT');
  }

  // getEmployees1() {
  //   return this.http.get(this.baseUrl+"/getAllEmployeesFromMsSql");
  // }

  getEmpCodeByDepartment(departmentId: number): Observable<any> {
      return this.http.get(`${this.baseUrl}/${departmentId}`);
  }

  getAllDepartments() {
    return this.http.get(`${this.baseUrl}/departments`);
 }

  getEmployeeById(id: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/${id}`);
  }

    createEmployee(employee: Employee): Observable<Employee> {
        return this.http.post<Employee>(`${this.baseUrl}`, employee);
    }
    // addAsset(asset) {
    //     return this.http.post(this.baseUrl, asset, { headers: { Authorization: this.authService.getToken() } });
    // }

    updateEmployee(id: any, employee:any) {
      return this.http.post(`${this.baseUrl}/${id}`, employee);
    }

    deleteEmployee(id:any) {
      return this.http.delete(`${this.baseUrl}/${id}`);
    }

    // deleteAsset(id) {
    //     return this.http.delete(`${this.baseUrl}/${id}`, { headers: { Authorization: this.authService.getToken() } });
    // }
}

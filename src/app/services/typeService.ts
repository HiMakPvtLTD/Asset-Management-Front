import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
// import { AuthService } from './auth.service';

interface Type{
    type_name:string;
  }
 
@Injectable({
    providedIn: 'root'
})
export class TypeService {
    // private baseUrl = 'http://localhost:5000/api/types';
    private baseUrl = environment.apiUrl + 'types'

    constructor(private http: HttpClient) {}

    getTypes() {
        return this.http.get(`${this.baseUrl}`);
    }

    createType(type: Type): Observable<Type> {
        //console.log(type)
        return this.http.post<Type>(`${this.baseUrl}`, type);
    }

    updateType(id:any, type:any) {
        return this.http.post(`${this.baseUrl}/${id}`, type );
    }

    deleteType(id:any) {
        return this.http.delete(`${this.baseUrl}/${id}`);
    }

    // deleteAsset(id) {
    //     return this.http.delete(`${this.baseUrl}/${id}`, { headers: { Authorization: this.authService.getToken() } });
    // }
}

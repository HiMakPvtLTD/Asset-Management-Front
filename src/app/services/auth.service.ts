import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { jwtDecode } from 'jwt-decode';
import {JwtHelperService} from "@auth0/angular-jwt";
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private loginUrl =  environment.apiUrl + 'employees'
 // private apiUrl = 'http://192.168.1.201:5000/api/users';
 // private loginUrl = 'http://192.168.1.201:5000/api/employees';
  constructor(private http: HttpClient) { }

  // register(user: any): Observable<any> {
  //   return this.http.post(`${this.apiUrl}/register`, user);
  // }

  login(user: any): Observable<any> {
    return this.http.post(`${this.loginUrl}/login`, user).pipe(
      map((response: any) => {
        if (response && response.token) {
          localStorage.clear();
          sessionStorage.clear();
          localStorage.setItem('authToken', response.token);

        }
        return response;
      })
    );
  }

  decodedToken() {
    const jwtHelper = new JwtHelperService();
    const token = this.getToken()!;
    return jwtHelper.decodeToken(token);
  }

  logout(): void {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userRole'); 
  }

  getToken(): string | null {
    return localStorage.getItem('authToken'); 
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  getUsernameFromToken(): string | null {
    const token = this.getToken();
    if (token) {
      const decoded: any = jwtDecode(token);
      return decoded.username; 
    }
    return null;
  }

isMenager(): boolean | null {
  const token = this.getToken();
  if (token) {
    const decoded: any = jwtDecode(token);

    return decoded.isManager === 'true';
  }
  return null;
}

  getIdFromToken(): string | null {
    const token = this.getToken();
    if (token) {
      const decoded: any = jwtDecode(token);
      //console.log(decoded)
      return decoded.id; 
    }
    return null;
  }

  getUserIdFromToken(): string | null {
    const token = this.getToken();
    if (token) {
      const decoded: any = jwtDecode(token);
      return decoded.UserIDFromSQL; 
    }
    return null;
  }
}

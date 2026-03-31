import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
const API = 'http://localhost:3000/api';

@Injectable({providedIn: 'root'})
export class AuthService {
  constructor(private http: HttpClient) {}
  login(username: string, password: string) {
    return this.http.post<any>(`${API}/auth/login`, { username, password });
  }
  setToken(token: string) { localStorage.setItem('token', token); }
  getToken() { return localStorage.getItem('token'); }
  getUser() { const t = this.getToken(); if (!t) return null; try { return JSON.parse(atob(t.split('.')[1])); } catch { return null; } }
  logout(){ localStorage.removeItem('token'); }
}

import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from './auth.service';
const API = 'http://localhost:3000/api';
@Injectable({providedIn: 'root'})
export class OrderService {
  constructor(private http: HttpClient, private auth: AuthService) {}
  private headers() {
    return { headers: new HttpHeaders({ Authorization: 'Bearer ' + this.auth.getToken() }) };
  }
  createOrder(tableId:number, items:any[], discount=0){ return this.http.post(`${API}/orders/create`, { tableId, items, discount }, this.headers()); }
  listForCashier(){ return this.http.get(`${API}/orders/list`, this.headers()); }
  payOrder(orderId:number, amount:number, method:string){ return this.http.post(`${API}/orders/${orderId}/pay`, { amount, method }, this.headers()); }
}

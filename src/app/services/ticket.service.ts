import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class TicketService {

//   private apiUrl = 'http://localhost:3000/tickets';
 private baseUrl =  environment.apiUrl + 'tickets'

  constructor(private http: HttpClient) { }

  getAllTickets(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}`);
  }
  getAllAdminTickets(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/admin/getAdminTickets`);
  }

  getAssignedTickets(id:any):Observable<any[]>{
    return this.http.get<any[]>(`${this.baseUrl}/assignedTicket/${id}`);
  }

  getTicketById(id: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/${id}`);
  }

  approveTicket(ticketId: number, managerId: number, remark: string): Observable<any> {
    const payload = { ticketId, managerId, remark };
    return this.http.post(`${this.baseUrl}/approve-ticket`, payload);
  }

  approveItTicketStatus(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/it/approve-it-ticket`, payload);
  }

  rejectTicket(ticketId: number, managerId: number, remark: string): Observable<any> {
    const payload = { ticketId, managerId, remark };
    return this.http.post(`${this.baseUrl}/reject/reject-ticket`, payload);
  }

  cancelTicket(ticketId: number, userId: number): Observable<any> {
    const payload = { ticketId, userId };
    return this.http.post(`${this.baseUrl}/cancel/cancel-ticket`, payload);
  }

  getTicketByManagerId(managerId: any): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/ticket/${managerId}`);
  }

  getTicketsByEmployeeId(employeeId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/user/${employeeId}`);
  }

  getApproveStatusTicketByEmployeeId(ticketId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/timeline/user/${ticketId}`);
  }
  
  createTicket(ticket: any): Observable<any> {
    return this.http.post<any>(this.baseUrl, ticket);
  }

  updateTicket(id: number, ticket: any): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/${id}`, ticket);
  }

  deleteTicket(id: number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/${id}`);
  }
}

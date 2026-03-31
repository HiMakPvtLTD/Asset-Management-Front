import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SharedService {
  private ticketsSource = new BehaviorSubject<any[]>([]);
  tickets$ = this.ticketsSource.asObservable();

  updateTickets(tickets: any[]) {
    this.ticketsSource.next(tickets);
  }
}

import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Observable } from 'rxjs';
@Injectable({providedIn:'root'})
export class SocketService {
  socket: Socket;
  constructor() { this.socket = io('http://localhost:3000'); }
  onEvent(event: string) { return new Observable<any>(observer => {
    this.socket.on(event, data => observer.next(data));
    return () => this.socket.off(event);
  });}
  emit(event: string, payload?: any){ this.socket.emit(event, payload); }
}

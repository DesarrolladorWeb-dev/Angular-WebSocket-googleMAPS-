// websocket.service.ts
import { Inject, Injectable } from '@angular/core';
import { Socket } from 'socket.io-client';
import { fromEvent, Observable } from 'rxjs';
@Injectable({
  providedIn: 'root',
})
export class WebsocketService {
  public socketStatus = false;
  // para manejar la info del usuario ingresado en login

  constructor(@Inject('SOCKET_IO') private socket: Socket) {
    this.checkStatus();
  }

  checkStatus(): void {
    this.socket.on('connect', () => {
      console.log('✅ Conectado al servidor');
      this.socketStatus = true;
    });

    this.socket.on('disconnect', () => {
      console.log('❌ Desconectado del servidor');
      this.socketStatus = false;
    });
  }
  emitir(evento: string, payload?: any, callback?: Function) {
    this.socket.emit(evento, payload, callback);
  }

  listen(evento: string): Observable<any> {
    return fromEvent(this.socket, evento);
  }
}

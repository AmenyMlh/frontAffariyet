import { Injectable } from '@angular/core';
import { Client, Stomp } from '@stomp/stompjs'; 
import * as SockJS from 'sockjs-client';
import { Observable, Subject } from 'rxjs';
import { getUserRoleFromToken } from '../../core/utils/jwt-helper';
import { NotificationResponse } from '../models/notification-response';

@Injectable({
  providedIn: 'root'
})
export class WebSocketService {
  private stompClients: Client[] = [];
  //private notificationsSubject: Subject<string> = new Subject<string>();
  private notificationsSubject = new Subject<NotificationResponse>(); 

  private webSocketEndpoints = [
    { url: 'http://localhost:8090/ws' },
    { url: 'http://localhost:8060/ws' },
    { url: 'http://localhost:8040/ws' }
  ];

  connect(userId: string) {
    const userRole = getUserRoleFromToken();
    console.log(`User role from token: ${userRole}`);

    this.webSocketEndpoints.forEach(endpoint => {
      const stompClient: Client = Stomp.over(new SockJS(endpoint.url));
      this.stompClients.push(stompClient);

      stompClient.onConnect = (frame) => {
        console.log(`Connected to ${endpoint.url}:`, frame);

        let topic: string;
        if (userRole === 'ADMIN') {
          topic = '/topic/admin-notifications';
        } else if (userRole === 'AGENCY') {
          topic = `/topic/agency-notifications/${userId}`;
        } else {
          topic = `/topic/user-${userId}`;
        }

        console.log(`Subscribed to topic: ${topic}`);

        stompClient.subscribe(topic, (message) => {
          if (message.body) {
            try {
              const parsed: NotificationResponse = JSON.parse(message.body);
              this.notificationsSubject.next(parsed);
            } catch (error) {
              console.error('Erreur de parsing WebSocket message:', error);
            }
          }
        });
      };

      stompClient.activate();
    });
  }

  getNotifications(): Observable<NotificationResponse> {
    return this.notificationsSubject.asObservable(); 
  }

  disconnect() {
    this.stompClients.forEach(client => client.deactivate());
    this.stompClients = [];
  }
}

import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { catchError, Observable, of } from "rxjs";
import { ChatRoom } from "../models/chatRoom.model";
import { environment } from "src/environments/environment";

@Injectable({ providedIn: 'root' })
export class ChatService {
  private apiUrl = `${environment.apiUrl}/chat/chats`; 

  constructor(private http: HttpClient) {}

  createOrGetRoom(propertyId: number, clientId: number, agencyId: number) {
    return this.http.post(`${this.apiUrl}/room`, null, {
      params: { propertyId, clientId, agencyId }
    });
  }

  sendMessage(message: any) {
    return this.http.post(`${this.apiUrl}/message`, message);
  }

  getMessages(roomId: number) {
    return this.http.get<any[]>(`${this.apiUrl}/messages/${roomId}`);
  }
  getAgencyChatRooms(agencyId: number): Observable<ChatRoom[]> {
    return this.http.get<ChatRoom[]>(`${this.apiUrl}/agency/${agencyId}/chat-rooms`);
  }
  getChatRoomById(id: number) {
  console.log('Appel getChatRoomById avec id:', id); // <-- pour vérifier appel
  return this.http.get<ChatRoom>(`${this.apiUrl}/room/${id}`);
}
getClientChatRooms(clientId: number): Observable<ChatRoom[]> {
  return this.http.get<ChatRoom[]>(`${this.apiUrl}/client/${clientId}/chat-rooms`);
}

getRoomByPropertyAndAgency(propertyId: number, agencyId: number): Observable<ChatRoom | null> {
  return this.http.get<ChatRoom>(`${this.apiUrl}/property/${propertyId}/agency/${agencyId}`)
    .pipe(
      catchError(err => {
        console.error('Error fetching chat room by property and agency', err);
        return of(null);
      })
    );
}

getUserNames(clientId: number, agencyId: number): Observable<{ clientName: string; agencyName: string }> {
  return this.http.get<{ clientName: string; agencyName: string }>(
    `${this.apiUrl}/usernames/${clientId}/${agencyId}`
  );
}




}

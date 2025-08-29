import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { Notification } from '../models/notification.model'; 
import { NotificationResponse } from '../models/notification-response';
import PageResponse from '../models/pageResponse';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  private host = `${environment.apiUrl}/notif/notifications`;

  private unreadCountSubject = new BehaviorSubject<number>(0);
  unreadCount$ = this.unreadCountSubject.asObservable();

  constructor(private http: HttpClient) {}

  updateUnreadCount(count: number): void {
    this.unreadCountSubject.next(count);
  }

  /**
   * Envoyer une nouvelle notification
   */
  sendNotification(notification: NotificationResponse): Observable<void> {
    return this.http.post<void>(this.host, notification);
  }

  /**
   * Récupérer les notifications paginées d’un utilisateur
   */
  getNotificationsByUser(
    userId: number,
    searchTerm?: string,
    seen?: boolean,
    page: number = 0,
    size: number = 10
  ): Observable<PageResponse<NotificationResponse>> {
    let params = new HttpParams()
      .set('page', page)
      .set('size', size);

    if (searchTerm) {
      params = params.set('searchTerm', searchTerm);
    }

    if (seen !== null && seen !== undefined) {
      params = params.set('seen', seen.toString());
    }

    return this.http.get<PageResponse<NotificationResponse>>(
      `${this.host}/user/${userId}`,
      { params }
    );
  }

  /**
   * Marquer toutes les notifications comme vues pour un utilisateur
   */
  markAllAsSeen(userId: number): Observable<void> {
    return this.http.put<void>(`${this.host}/user/${userId}/mark-all-seen`, {});
  }

  /**
   * Marquer une seule notification comme vue
   */
  markAsSeen(notificationId: number, userId: number): Observable<void> {
    return this.http.put<void>(
      `${this.host}/${notificationId}/user/${userId}/mark-seen`,
      {}
    );
  }

  /**
   * Supprimer toutes les notifications d’un utilisateur
   */
  deleteAllByUser(userId: number): Observable<void> {
    return this.http.delete<void>(`${this.host}/user/${userId}`);
  }
}

import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class FollowService {
  private baseUrl = `${environment.apiUrl}/user/follows`;

  constructor(private http: HttpClient) {}

  followAgency(userId: number, agencyId: number): Observable<any> {
    const params = new HttpParams().set('userId', userId).set('agencyId', agencyId);
    return this.http.post(`${this.baseUrl}/follow`, null, { params });
  }

  unfollowAgency(userId: number, agencyId: number): Observable<any> {
    const params = new HttpParams().set('userId', userId).set('agencyId', agencyId);
    return this.http.delete(`${this.baseUrl}/unfollow`, { params });
  }

  isFollowing(userId: number, agencyId: number): Observable<boolean> {
    const params = new HttpParams().set('userId', userId).set('agencyId', agencyId);
    return this.http.get<boolean>(`${this.baseUrl}/is-following`, { params });
  }

  getFollowedAgencies(userId: number): Observable<number[]> {
    const params = new HttpParams().set('userId', userId);
    return this.http.get<number[]>(`${this.baseUrl}/my-agencies`, { params });
  }

 getFollowersCount(agencyId: number): Observable<number> {
  return this.http.get<{ count: number }>(`${this.baseUrl}/followers/count`, {
    params: { agencyId: agencyId.toString() }
  }).pipe(
    map(response => response.count)
  );
}



}

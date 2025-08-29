import { HttpClient } from "@angular/common/http";
import { Review } from "../models/review.model";
import { Observable } from "rxjs";
import { Injectable } from "@angular/core";
import { environment } from "src/environments/environment";

@Injectable({
  providedIn: 'root'
})
export class ReviewService {

  private apiUrl =  `${environment.apiUrl}/rvw/reviews`;  

  constructor(private http: HttpClient) { }

  addReview(review: Review): Observable<void> {
    return this.http.post<void>(this.apiUrl, review);
  }

  getReviewsForAgency(agencyId: number): Observable<Review[]> {
    return this.http.get<Review[]>(`${this.apiUrl}/agency/${agencyId}`);
  }

  getAverageRating(agencyId: number): Observable<number> {
    return this.http.get<number>(`${this.apiUrl}/agency/${agencyId}/average`);
  }

reviewExists(userId: number, agencyId: number, appointmentId: number): Observable<boolean> {
  const params = { userId, agencyId, appointmentId };
  return this.http.get<boolean>(`${this.apiUrl}/exists`, { params });
}

}
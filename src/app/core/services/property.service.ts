import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Property } from '../models/property.model';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PropertyService {

  private baseUrl = `${environment.apiUrl}/prop/properties`;

  constructor(private http: HttpClient) { }

  addProperty(property: Property): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/add`, property);
  }

  updateProperty(id: number, property: any): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/${id}`, property);
  }

  uploadPropertyFiles(propertyId: number, formData: FormData): Observable<Property> {
    return this.http.post<Property>(`${this.baseUrl}/${propertyId}/upload`, formData);
  }
  getAllProperties(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}`);
  }

  getPropertyById(id: number): Observable<Property> {
    return this.http.get<Property>(`${this.baseUrl}/${id}`);
  }

  deleteProperty(id: number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/${id}`);
  }
  getPropertyByAgencyId(id: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/agency/${id}`);
  }
  getPropertiesCountByStatusAndAgency(status: string, agencyId: number): Observable<number> {
    const url = `${this.baseUrl}/status/${status}/agency/${agencyId}`;
    return this.http.get<number>(url);
  }

  getPropertiesCountByLocation(location: string, agencyId: number): Observable<number> {
    const url = `${this.baseUrl}/location/agency/${location}/${agencyId}`;
    return this.http.get<number>(url);
  }

  getAgencyIdByPropertyId(propertyId: number): Observable<number> {
    return this.http.get<number>(`${this.baseUrl}/property/${propertyId}`);
  }

  getTotalProperties(agencyId: number): Observable<number> {
    return this.http.get<number>(`${this.baseUrl}/total/${agencyId}`);
  }

  getPropertiesByType(agencyId: number): Observable<{ [key: string]: number }> {
    return this.http.get<{ [key: string]: number }>(`${this.baseUrl}/by-type/${agencyId}`);
  }

  getPropertiesByStatus(agencyId: number): Observable<{ [key: string]: number }> {
    return this.http.get<{ [key: string]: number }>(`${this.baseUrl}/by-status/${agencyId}`);
  }

  likeProperty(propertyId: number, userId: number): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${propertyId}/like?userId=${userId}`, {});
  }

  unlikeProperty(propertyId: number, userId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${propertyId}/unlike?userId=${userId}`);
  }

  getLikesCount(propertyId: number): Observable<number> {
    return this.http.get<number>(`${this.baseUrl}/${propertyId}/likes/count`);
  }

  isLikedByUser(propertyId: number, userId: number): Observable<boolean> {
    return this.http.get<boolean>(`${this.baseUrl}/${propertyId}/isLiked?userId=${userId}`);
  }

  getFavoritesByUser(userId: number): Observable<Property[]> {
  return this.http.get<Property[]>(`${this.baseUrl}/favorites/${userId}`);
}

getRecommendedProperties(userId: number): Observable<Property[]> {
  return this.http.get<Property[]>(`${this.baseUrl}/recommended/${userId}`);
}




}

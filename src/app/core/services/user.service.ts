import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { User } from '../models/user.model';
import { Agency } from '../models/agency.model';
import { UserUpdateRequest } from '../models/userUpdateRequest.model';
import { ChangePasswordRequest } from '../models/changePasswordRequest.model';
import { HttpHeaders } from '@angular/common/http';
import { UserDTO } from '../models/userDto.model';
import { UserRes } from '../models/userRes.model';
import { environment } from 'src/environments/environment';
import { DocumentVerificationResponse } from '../models/documentVerificationResponse.model';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private apiUrl = `${environment.apiUrl}/user/users`;
  private jwtToken = localStorage.getItem("authToken");

  constructor(private http: HttpClient) { }
  
  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(this.apiUrl);
  }

   getUserById(id: number): Observable<UserRes> {
  const token = localStorage.getItem('authToken');
  const headers = {
    Authorization: `Bearer ${token}`
  };

  return this.http.get<UserRes>(`${this.apiUrl}/${id}`, { headers });
}

  getUserByEmail(email: string): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/email/${email}`);
  }

  verifyCode(email: string, code: string) {
    return this.http.post<{ message: string, token: string, role: string }>(
      `${this.apiUrl}/verify-code`,
      { email: email, code: code }
    );
  }
verifyDocuments(): Observable<DocumentVerificationResponse> {
    const token = localStorage.getItem('authToken');
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    return this.http.get<DocumentVerificationResponse>(`${this.apiUrl}/verify-documents`, { headers });
  }

  createUser(user: User): Observable<any> {
    return this.http.post(`${this.apiUrl}/add`, user);
  }
  createUserAgency(agency: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/add`, agency);
  }


  updateUser(userId: number, formData: FormData): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/update/${userId}`, formData);
  }

  uploadProfilePicture(userId: number, file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('userId', userId.toString());

    return this.http.post(`${this.apiUrl}/upload-profile-picture`, formData);
  }


  changePassword(userId: number, request: ChangePasswordRequest): Observable<{ success: boolean; message: string }> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.jwtToken}`
    });

    return this.http.put<{ success: boolean; message: string }>(
      `${this.apiUrl}/change-password`,
      request,
      { headers }
    );
  }


  deleteUser(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getNotApprovedUsersWithDocuments(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/not-approved`);
  }

  approveUser(userId: number): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/approve/${userId}`, {});
  }
  approveDocument(userId: number, docType: string): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/approve-document/${userId}/${docType}`, {});
  }

  markDocumentIncorrect(userId: number, docType: string): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/mark-document-incorrect/${userId}/${docType}`, {});
  }

  getAgencyByUser(userId: number): Observable<Agency> {
    return this.http.get<Agency>(`${this.apiUrl}/agency/${userId}`);
  }
  getAgencyById(id: number): Observable<Agency> {
    return this.http.get<Agency>(`${this.apiUrl}/get/agency/${id}`);
  }
  getAgencyByUserAndSubscription(userId: number, subscriptionId: number): Observable<Agency> {
    return this.http.get<Agency>(`${this.apiUrl}/agency/${userId}/${subscriptionId}`);
  }
  getUnapprovedAgencies(): Observable<Agency[]> {
    return this.http.get<Agency[]>(`${this.apiUrl}/payment/unapproved`);
  }
  approveAgencyPayment(agencyId: number): Observable<Agency> {
    return this.http.put<Agency>(`http://localhost:8090/api/users/payment/approve/${agencyId}`, {});
  }

}

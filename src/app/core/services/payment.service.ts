import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Payment } from '../models/payment.model';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PaymentService {

  private apiUrl = `${environment.apiUrl}/sub/payments`; 

  constructor(private http: HttpClient) { }

  
 createPayment(payment: Payment, file?: File): Observable<Payment> {
  const formData = new FormData();
  formData.append('payment', new Blob([JSON.stringify(payment)], { type: 'application/json' }));
  if (file) {
    formData.append('attachment', file);
  }

  return this.http.post<Payment>(this.apiUrl, formData);
}



  getAllPayments(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  
  getPaymentById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }


  deletePayment(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
  getUnapprovedPayments(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/unapproved`);
  }

  approvePayment(id: number): Observable<string> {
    return this.http.put(`${this.apiUrl}/approve/${id}`, null, { responseType: 'text' });
  }
}

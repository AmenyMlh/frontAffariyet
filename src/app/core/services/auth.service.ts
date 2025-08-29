import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { decodeToken, getUserFirstNameFromToken, getUserRoleFromToken } from '../utils/jwt-helper';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private isAuthenticated: boolean = false; 
   
  private apiUrl = `${environment.apiUrl}/user/auth`;

  constructor(private http: HttpClient,private router: Router) {
    this.isAuthenticated = !!localStorage.getItem('authToken'); 
  }
  

  signIn(user: any): Observable<any> {
  const params = new HttpParams()
    .set('email', user.email)
    .set('password', user.password);

  return this.http.post<any>(`${this.apiUrl}/login`, null, { params }).pipe(
    tap((response) => {
      console.log('la réponse du login', response);

      if (response.jwt) {
        localStorage.setItem('authToken', response.jwt);

        const role = getUserRoleFromToken(); 

        if (role === 'AGENCY') {
          window.location.href = '/home/pages/dashboard/dashboard-agency';
        } else if (role === 'INDIVIDUAL') {
          window.location.href = '/home/pages/apps/feed';
        } else {
          window.location.href = '/home'; 
        }
      }
    })
  );
}

  

  getAuthStatus(): boolean {
    return this.isAuthenticated;
  } 
  isLoggedIn(): boolean {
    return localStorage.getItem('authToken') ? true : false;
  }
  logout(): void {
    Swal.fire({
      title: 'Êtes-vous sûr ?',
      text: 'Vous allez être déconnecté de votre compte.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Oui, déconnectez-moi',
      cancelButtonText: 'Annuler'
    }).then((result) => {
      if (result.isConfirmed) {
        localStorage.clear(); 
        window.location.href = ''; 
        Swal.fire('Déconnecté !', 'Vous avez été déconnecté.', 'success');
      }
    });
  }
  forgotPassword(email: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/forgot-password`, null, {
      params: new HttpParams().set('email', email)
    });
  }
  resetPassword(email: string, resetToken: string, newPassword: string): Observable<any> {
    const params = new HttpParams()
      .set('email', email)
      .set('resetToken', resetToken)
      .set('newPassword', newPassword);
  
    return this.http.post<any>(`${this.apiUrl}/reset-password`, null, { params }).pipe(
      tap(response => {
        if (response) {
          Swal.fire({
            title: 'Password Reset Successful!',
            text: 'Your password has been successfully reset.',
            icon: 'success',
            confirmButtonText: 'Okay'
          });
          this.router.navigate(['/auth/login']); 
        }
      })
    );
  }
  
}

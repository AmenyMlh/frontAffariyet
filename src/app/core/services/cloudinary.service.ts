import { Injectable } from '@angular/core';
import { HttpClient, HttpEvent, HttpHeaders, HttpEventType, HttpErrorResponse } from '@angular/common/http';
import { forkJoin, Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class CloudinaryService {
  constructor(private http: HttpClient) {}

  uploadImage(file: File): Observable<HttpEvent<any>> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', 'documents'); 

    const cloudinaryUrl = 'https://api.cloudinary.com/v1_1/dp4dulbzz/image/upload';

    return this.http.post<any>(cloudinaryUrl, formData, {
      headers: new HttpHeaders(),
      observe: 'events', 
      reportProgress: true,
    }).pipe(
      catchError((error: HttpErrorResponse) => {
        console.error('Upload failed', error);
        throw error; 
      })
    );
  }
  uploadFile(file: File, type: 'image' | 'video' | 'raw' = 'image'): Observable<HttpEvent<any>> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', 'documents');
  
    const cloudinaryUrl = `https://api.cloudinary.com/v1_1/dp4dulbzz/${type}/upload`;
  
    return this.http.post<any>(cloudinaryUrl, formData, {
      headers: new HttpHeaders(),
      observe: 'events',
      reportProgress: true,
    }).pipe(
      catchError((error: HttpErrorResponse) => {
        console.error('Upload failed', error);
        return throwError(() => error);
      })
    );
  }
  
  
  
}

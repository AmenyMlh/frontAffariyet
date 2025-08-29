import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { AppointmentRequestDto } from "../models/appointmentRequestDto.model";
import { Appointment } from "../models/appointment.model";
import { Observable } from "rxjs";
import { User } from "../models/user.model";
import { environment } from "src/environments/environment";

@Injectable({
  providedIn: 'root'
})
export class AppointmentService {
  private apiUrl = `${environment.apiUrl}/rdv/appointments`;

  constructor(private http: HttpClient) { }

  // Créer un rendez-vous
  createAppointment(request: AppointmentRequestDto): Observable<Appointment> {
    return this.http.post<Appointment>(`${this.apiUrl}`, request);
  }

  // Obtenir un rendez-vous par ID
  getAppointmentById(id: number): Observable<Appointment> {
    return this.http.get<Appointment>(`${this.apiUrl}/${id}`);
  }

  // Liste des rendez-vous d’une agence
  getAppointmentsByAgency(agencyId: number): Observable<Appointment[]> {
    return this.http.get<Appointment[]>(`${this.apiUrl}/agency/${agencyId}`);
  }

  // Liste des rendez-vous d’un client
  getAppointmentsByClient(clientId: number): Observable<Appointment[]> {
    return this.http.get<Appointment[]>(`${this.apiUrl}/client/${clientId}`);
  }

  // Confirmer un rendez-vous
  confirmAppointment(id: number): Observable<Appointment> {
    return this.http.put<Appointment>(`${this.apiUrl}/${id}/confirm`, {});
  }

  // ✅ Annuler un rendez-vous (client)
  cancelAppointment(appointment: Appointment): Observable<void> {
  return this.http.put<void>(`${this.apiUrl}/${appointment.id}/cancel`, appointment);
}

  // ✅ Rejeter un rendez-vous (agence)
  rejectAppointment(id: number): Observable<Appointment> {
    return this.http.put<Appointment>(`${this.apiUrl}/${id}/reject`, {});
  }

  checkAvailability(agencyId: number, date: string, time: string): Observable<boolean> {
    return this.http.get<boolean>(`${this.apiUrl}/check-availability`, {
      params: {
        agencyId,
        date,
        time
      }
    });
  }

  getUnavailableSlots(agencyId: number): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/agency/${agencyId}/unavailable-slots`);
  }
  hasExistingAppointment(clientId: number, propertyId: number): Observable<boolean> {
    return this.http.get<boolean>(`${this.apiUrl}/exist?clientId=${clientId}&propertyId=${propertyId}`);
  }

  getUserById(clientId: number): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/user/${clientId}`);
  }

  confirmVisit(appointmentId: number, byClient: boolean) {
  return this.http.put<Appointment>(
    `${this.apiUrl}/${appointmentId}/confirm-visit`,
    { byClient } 
  );
}





}
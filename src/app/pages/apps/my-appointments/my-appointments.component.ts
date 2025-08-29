import { Component, OnInit } from '@angular/core';
import { Appointment } from 'src/app/core/models/appointment.model';
import { AppointmentService } from 'src/app/core/services/appointment.sevice';
import { PropertyService } from 'src/app/core/services/property.service';
import { UserService } from 'src/app/core/services/user.service';
import { getUserIdFromToken, isUserActiveFromToken } from 'src/app/core/utils/jwt-helper';
import { ToastrService } from 'ngx-toastr';  // <-- import toastr
import { Router } from '@angular/router';

@Component({
  selector: 'app-my-appointments',
  templateUrl: './my-appointments.component.html',
  styleUrls: ['./my-appointments.component.scss']
})
export class MyAppointmentsComponent implements OnInit {

  appointments: Appointment[] = [];
  loading = false;
  propertyTitle: String = '';
  propertyAddress: String = '';
  agencyName?: String;
  phoneNumber?: String;
  selectedAppointment: any = null;
  showDetailsModal: boolean = false;
  selectedAppointmentToCancel: Appointment | null = null;
  showCancelModal: boolean = false;
  cancellationNote: string = '';

  selectedAppointmentWithReason: Appointment | null = null;
  showReasonModal: boolean = false;
  

  constructor(
    private appointmentService: AppointmentService,
    private propertyService: PropertyService,
    private userService: UserService,
    private toastr: ToastrService,
    private router: Router
  ) { }

  ngOnInit(): void {
    
    this.fetchAppointments();
  }

  fetchAppointments(): void {
    const clientId = getUserIdFromToken();
    this.loading = true;

    this.appointmentService.getAppointmentsByClient(clientId).subscribe({
      next: (data) => {
        this.appointments = data;
        this.appointments.forEach(appointment => {
          this.propertyService.getPropertyById(appointment.propertyId).subscribe({
            next: (property) => {
              this.propertyTitle = property.title;
              this.propertyAddress = property.location;
            },
            error: (err) => {
              console.warn(`Propriété ${appointment.propertyId} introuvable`, err);
              this.propertyTitle = 'Propriété inconnue';
            }
          });
          this.userService.getAgencyById(appointment.agencyId).subscribe({
            next: (agency) => {
              this.agencyName = agency.agencyName || 'Agence';
            },
            error: (err) => {
              console.warn(`Agence ${appointment.agencyId} introuvable`, err);
              this.agencyName = 'Agence inconnue';
            }
          });
        });
        this.loading = false;
      },
      error: (err) => {
        console.error("Erreur lors de la récupération des rendez-vous", err);
        this.toastr.error("Erreur lors de la récupération des rendez-vous", "Erreur");
        this.loading = false;
      }
    });
  }

  viewAppointmentDetails(appt: Appointment): void {
    this.selectedAppointment = appt;
    this.showDetailsModal = true;
  }

  closeDetailsModal(): void {
    this.showDetailsModal = false;
    this.selectedAppointment = null;
  }

  cancelAppointment(appt: Appointment): void {
    this.selectedAppointmentToCancel = appt;
    this.showCancelModal = true;
  }

  confirmCancelAppointment(): void {
    if (!this.selectedAppointmentToCancel) return;

    const updatedAppointment = {
      ...this.selectedAppointmentToCancel,
      notes: this.cancellationNote
    };

    this.appointmentService.cancelAppointment(updatedAppointment).subscribe({
      next: () => {
        this.showCancelModal = false;
        this.toastr.success("Rendez-vous annulé avec succès.", "Succès");
        this.fetchAppointments();
        this.cancellationNote = '';
      },
      error: () => {
        this.toastr.error("Erreur lors de l'annulation du rendez-vous.", "Erreur");
        this.showCancelModal = false;
      }
    });
  }

  formatDateFr(dateString: string | Date): string {
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    };

    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', options);
  }

  viewCancellationReason(appt: Appointment): void {
    this.selectedAppointmentWithReason = appt;
    this.showReasonModal = true;
  }

  goToVisitDetails(appointmentId: number): void {
  this.router.navigate(['/home/pages/apps/appointment-details', appointmentId]);
}
}

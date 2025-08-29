import { Component, OnInit } from '@angular/core';
import { Appointment } from 'src/app/core/models/appointment.model';
import { AppointmentService } from 'src/app/core/services/appointment.sevice';
import { PropertyService } from 'src/app/core/services/property.service';
import { UserService } from 'src/app/core/services/user.service';
import { getAgencyIdFromToken, getUserIdFromToken, isUserActiveFromToken } from 'src/app/core/utils/jwt-helper';
import { ToastrService } from 'ngx-toastr';  // <-- Import Toastr
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-agency-appointments',
  templateUrl: './agency-appointments.component.html',
  styleUrls: ['./agency-appointments.component.scss']
})
export class AgencyAppointmentsComponent implements OnInit {
  appointments: Appointment[] = [];
  loading = false;
  errorMessage = '';
  propertyTitle: String = '';
  propertyAddress: String = '';
  agencyName?: String;
  clientName?: String;
  showDetailsModal: boolean = false;
  selectedAppointmentToCancel: Appointment | null = null;
  showCancelModal: boolean = false;

  cancellationNote: string = '';
  selectedAppointmentWithReason: Appointment | null = null;
  showReasonModal: boolean = false;
  isActive: boolean = false;

  // Inject ToastrService
  constructor(
    private appointmentService: AppointmentService,
    private propertyService: PropertyService,
    private userService: UserService,
    private toastr: ToastrService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.isActive = isUserActiveFromToken();
    this.fetchAppointments();
  }

  fetchAppointments(): void {
    const agencyId = getUserIdFromToken();
    this.loading = true;

    this.appointmentService.getAppointmentsByAgency(agencyId).subscribe({
      next: (data) => {
        this.appointments = data;

        this.appointments.forEach((appointment) => {
          // Récupérer la propriété
          this.propertyService.getPropertyById(appointment.propertyId).subscribe({
            next: (property) => {
              this.propertyTitle = property.title;
              this.propertyAddress = property.location;
            },
            error: () => {
              this.propertyTitle = 'Propriété inconnue';
              this.propertyAddress = 'Adresse inconnue';
            }
          });

          // Récupérer le client
          this.appointmentService.getUserById(appointment.clientId).subscribe({
            next: (client) => {
              this.clientName = `${client.firstName} ${client.lastName}`;
            },
            error: () => {
              this.clientName = 'Client inconnu';
            }
          });

          // Récupérer l'agence
          this.userService.getAgencyById(appointment.agencyId).subscribe({
            next: (agency) => {
              this.agencyName = agency.agencyName || 'Agence';
            },
            error: () => {
              this.agencyName = 'Agence inconnue';
            }
          });
        });

        this.loading = false;
      },
      error: (err) => {
        console.error("Erreur lors de la récupération des rendez-vous", err);
        this.loading = false;
        this.toastr.error("Erreur lors de la récupération des rendez-vous", "Erreur");
      }
    });
  }

  confirmAppointment(appt: Appointment): void {
    this.appointmentService.confirmAppointment(appt.id!).subscribe({
      next: (updated: Appointment) => {
        appt.status = updated.status;
        this.toastr.success("Rendez-vous confirmé avec succès", "Succès");
      },
      error: () => {
        this.toastr.error("Erreur lors de la confirmation du rendez-vous", "Erreur");
      }
    });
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

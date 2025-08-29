import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Agency } from 'src/app/core/models/agency.model';
import { Appointment } from 'src/app/core/models/appointment.model';
import { Property } from 'src/app/core/models/property.model';
import { User } from 'src/app/core/models/user.model';
import { UserRes } from 'src/app/core/models/userRes.model';
import { AppointmentService } from 'src/app/core/services/appointment.sevice';
import { PropertyService } from 'src/app/core/services/property.service';
import { ReviewService } from 'src/app/core/services/review.service';
import { UserService } from 'src/app/core/services/user.service';
import { getUserRoleFromToken } from 'src/app/core/utils/jwt-helper';

@Component({
  selector: 'app-appointment-details',
  templateUrl: './appointment-details.component.html',
  styleUrls: ['./appointment-details.component.scss']
})
export class AppointmentDetailsComponent implements OnInit {
  appointmentId: number | null = null;
  appointment!: Appointment;
  client!: UserRes;
  agency!: UserRes;
  property!: Property;
  hasReviewed = false;
  isLoading = true;
  currentUserRole: string = getUserRoleFromToken();
  newReview: {
    rating: number,
    comment: string,
    agencyId: number,
    appointmentId: number,
    reviewerId: number
  } = {
      rating: 0,
      comment: '',
      agencyId: 0,
      appointmentId: 0,
      reviewerId: 0
    };

  constructor(private route: ActivatedRoute, private appointmentService: AppointmentService,
    private userService: UserService, private propertyService: PropertyService,
    private toastr: ToastrService, private reviewService: ReviewService) { }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    this.appointmentId = idParam ? +idParam : null;

    if (this.appointmentId !== null) {
      this.loadAppointmentDetails();
    } else {
      console.error('ID de rendez-vous manquant dans l’URL.');
      this.isLoading = false;
    }
  }

  loadAppointmentDetails(): void {
    if (!this.appointmentId) return;

    this.appointmentService.getAppointmentById(this.appointmentId).subscribe({
      next: (res) => {
        this.appointment = res;
        this.loadProperty(res.propertyId);
        this.loadUser(res.clientId);
        this.loadAgency(res.agencyId);
        this.newReview.appointmentId = res.id;
        this.newReview.agencyId = res.agencyId;
        this.newReview.reviewerId = res.clientId;
        this.checkIfReviewed();
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur lors du chargement du rendez-vous :', err);
        this.isLoading = false;
      }
    });
  }

  confirmVisitByClient(): void {
    this.appointmentService.confirmVisit(this.appointmentId!, true).subscribe({
      next: (updated) => {
        this.appointment = updated;
        this.toastr.success("Confirmation envoyée à l'agence !");
      },
      error: () => {
        this.toastr.error("Erreur lors de la confirmation par le client.");
      }
    });
  }

  confirmVisitByAgency(): void {
    this.appointmentService.confirmVisit(this.appointmentId!, false).subscribe({
      next: (updated) => {
        this.appointment = updated;
        this.toastr.success("Confirmation envoyée au client !");
      },
      error: () => {
        this.toastr.error("Erreur lors de la confirmation par l'agence.");
      }
    });
  }



  loadUser(userId: number): void {
    this.userService.getUserById(userId).subscribe({
      next: (user) => {
        this.client = user;
        console.log("client", this.client);
      },
      error: () => console.warn(`Client non trouvé`)
    });
  }

  loadAgency(userId: number): void {
    this.userService.getUserById(userId).subscribe({
      next: (user) => {
        this.agency = user;
      },
      error: () => console.warn(`Utilisateur (agence) non trouvé`)
    });
  }


  loadProperty(propertyId: number): void {
    this.propertyService.getPropertyById(propertyId).subscribe({
      next: (prop) => (this.property = prop),
      error: () => console.warn("Propriété introuvable")
    });
  }

  setRating(star: number): void {
    this.newReview.rating = star;
  }

  checkIfReviewed(): void {
  const reviewerId = this.appointment.clientId;
  const agencyId = this.appointment.agencyId;
  const appointmentId = this.appointment.id;

  this.reviewService.reviewExists(reviewerId, agencyId, appointmentId).subscribe({
    next: (exists) => {
      this.hasReviewed = exists;
    },
    error: () => {
      console.error("Erreur lors de la vérification de l'avis.");
    }
  });
}



  submitReview(): void {
    if (!this.newReview.comment || !this.newReview.rating) return;

    this.reviewService.addReview(this.newReview).subscribe({
      next: () => {
        this.toastr.success("Merci pour votre avis !");
        this.newReview.rating = 0;
        this.newReview.comment = '';
        this.hasReviewed = true;
      },
      error: () => {
        this.toastr.error("Erreur lors de l'envoi de l'avis.");
      }
    });
  }

}

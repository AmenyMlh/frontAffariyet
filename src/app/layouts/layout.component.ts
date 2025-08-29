import { Component, OnInit } from '@angular/core';
import Swal from 'sweetalert2';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { EventService } from '../core/services/event.service';
import {
  LAYOUT_VERTICAL, LAYOUT_HORIZONTAL, LAYOUT_TWOCOLUMN, LAYOUT_MODE, LAYOUT_WIDTH,
  LAYOUT_POSITION, SIDEBAR_SIZE, SIDEBAR_COLOR, TOPBAR
} from './layout.model';
import { getUserFirstNameFromToken, getUserRoleFromToken, getUserSubscriptionIdFromToken, getUserIdFromToken } from '../core/utils/jwt-helper';
import { Agency } from '../core/models/agency.model';
import { UserService } from '../core/services/user.service';
import { SubscriptionService } from '../core/services/subscription.service';
import { Subscription } from '../core/models/subscription.model'; // Assurez-vous que Subscription est importé correctement
import { switchMap, map } from 'rxjs/operators'; // Importer les opérateurs nécessaires
import { throwError } from 'rxjs';

@Component({
  selector: 'app-layout',
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.scss']
})

/**
 * Layout Component
 */
export class LayoutComponent implements OnInit {

  layoutType!: string;
  userRole: string = getUserRoleFromToken();
  subscriptionId: number | null = null;

  constructor(private eventService: EventService, private http: HttpClient, private userService: UserService, private subscriptionService: SubscriptionService) { }

  ngOnInit(): void {
    this.layoutType = LAYOUT_VERTICAL;
    if (!this.isAuthenticated()) {
      console.log('No auth token found, redirecting to login.');
      window.location.href = "/auth/login";
      return;
    }
    Swal.fire({
      title: `Bienvenue, ${getUserFirstNameFromToken()} !`,
      text: 'Vous êtes connecté avec succès.',
      icon: 'success',
      timer: 3000,
      showConfirmButton: false
    });

    if (this.userRole === 'AGENCY') {
      this.verifyDocuments();
      //this.getSubscriptionDetails(); // Vous pouvez décommenter si nécessaire
    }

    this.eventService.subscribe('changeLayout', (layout) => {
      this.layoutType = layout;
    });
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('authToken');
  }

  verifyDocuments(): void {
    this.userService.verifyDocuments().subscribe(
      (response) => {
        const missingDocs = [];
        if (!response.rneFile) missingDocs.push("Registre National des Entreprises (RNE)");
        if (!response.patenteFile) missingDocs.push("Patente");
        if (!response.cinFile) missingDocs.push("Carte d'Identité Nationale (CIN)");

        if (missingDocs.length) {
          Swal.fire({
            title: 'Documents manquants !',
            text: `Il vous manque les documents suivants : ${missingDocs.join(', ')}. Veuillez les télécharger dès que possible.`,
            icon: 'warning',
            confirmButtonText: 'OK'
          }).then(() => {
            this.getSubscriptionDetails();
          });
        } else {
          this.getSubscriptionDetails();
        }
      },
      (error) => {
        console.error('Erreur lors de la vérification des documents:', error);
      }
    );
  }

  getSubscriptionDetails(): void {
    const token = localStorage.getItem('authToken');
    if (!token) {
      console.error("No JWT token found in localStorage.");
      return;
    }
  
    const userId = getUserIdFromToken(); 
    const subscriptionId = getUserSubscriptionIdFromToken(); 
    if (subscriptionId === undefined || userId === undefined) {
      console.warn("No subscription ID or user ID found in token.");
      return;
    }
  
    const headers = new HttpHeaders({ 'Authorization': `Bearer ${token}` });
  
    this.userService.getAgencyByUserAndSubscription(userId, subscriptionId).pipe(
      switchMap((agency: Agency) => {
        if (agency.subscriptionId === undefined) {
          return throwError('Subscription ID is undefined');
        }
        return this.subscriptionService.getSubscriptionById(agency.subscriptionId).pipe(
          map((subscription: Subscription) => {
            return { agency, subscription };
          })
        );
      })
    ).subscribe(
      (data) => {
        const { agency, subscription } = data;
        const startDate = agency.startDate ? new Date(agency.startDate) : null;
        const endDate = agency.endDate ? new Date(agency.endDate) : null;
  
        const formatDate = (date: Date | null): string => {
          return date ? `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getFullYear()}` : 'N/A';
        };
        
        const formattedStartDate = formatDate(startDate);
        const formattedEndDate = formatDate(endDate);
        
  
        Swal.fire({
          title: `Détails de l'abonnement: ${agency.agencyName}`,
          html: `
            <ul style="text-align: left; padding-left: 20px; list-style-position: inside;">
            <li><strong>Durée de l'abonnement:</strong> ${subscription.durationInMonths} mois</li>
            <li><strong>Date de début:</strong> ${formattedStartDate}</li>
            <li><strong>Date de fin:</strong> ${formattedEndDate}</li>
            <li><strong>Prix de l'abonnement:</strong> ${subscription.price} TND</li>
            </ul>
            <p>Veuillez procéder à l'activation de votre abonnement en effectuant un virement sur le RIB suivant :</p>
            <p><strong>RIB:</strong> XXXXXXXXXXXXXXXXXXXXX</p>
          `,
          icon: 'info',
          confirmButtonText: 'OK'
        }).then((result) => {
          if (result.isConfirmed) {
            //window.location.href = '/home'; 
          }
        });
      },
      (error) => {
        console.error("Erreur lors de la récupération des détails de l'agence et de l'abonnement:", error);
      }
    );
  }
  
  
  isVerticalLayoutRequested() {
    return this.layoutType === LAYOUT_VERTICAL;
  }

  isHorizontalLayoutRequested() {
    return this.layoutType === LAYOUT_HORIZONTAL;
  }

  isTwoColumnLayoutRequested() {
    return this.layoutType === LAYOUT_TWOCOLUMN;
  }
}

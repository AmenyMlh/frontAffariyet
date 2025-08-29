import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AppointmentRequestDto } from 'src/app/core/models/appointmentRequestDto.model';
import { NotificationResponse } from 'src/app/core/models/notification-response';
import { Property } from 'src/app/core/models/property.model';
import { User } from 'src/app/core/models/user.model';
import { AppointmentService } from 'src/app/core/services/appointment.sevice';
import { ChatService } from 'src/app/core/services/chat.service';
import { PropertyService } from 'src/app/core/services/property.service';
import { UserService } from 'src/app/core/services/user.service';
import { getUserEmailFromToken, getUserIdFromToken } from 'src/app/core/utils/jwt-helper';

@Component({
  selector: 'app-feed',
  templateUrl: './feed.component.html',
  styleUrls: ['./feed.component.scss']
})
export class FeedComponent implements OnInit {

  properties: Property[] = [];
  favorites: any[] = [];
  selectedImages: string[] = [];
  currentImageIndex: number = 0;
  profilePictureUrl?: string = '';
  userEmail: string | null = null;
  userId = getUserIdFromToken();
  userLike= getUserIdFromToken();
  role: string | null = null;
  selectedPropertyId: number | null = null;
  chatRoomId: number | null = null;
  selectedAgencyName: string = '';
  messages: string[] = [];
  showChat: boolean = false;
  selectedProperty: Property | null = null;
  showAppointmentModal: boolean = false;
  unavailableSlots: Date[] = [];
  selectedDate: string = '';
  selectedTime: string = '';
  unavailableTimes: string[] = [];
  timeSlots: string[] = [];
  appointmentDurationMinutes = 60;
  bookedProperties: number[] = [];
  visibleImagesCountMap: { [key: number]: number } = {};
  recommendedProperties: Property[] = [];

  constructor(private propertyService: PropertyService, private userService: UserService, private route: ActivatedRoute,
    private chatService: ChatService, private appointmentService: AppointmentService, private toastr: ToastrService, private router: Router) { }

  ngOnInit(): void {
     
    this.loadProperties();
    this.loadRecommendedProperties();
    this.generateTimeSlots();
    this.route.params.subscribe(params => {
      const roomId = +params['roomId'];
      if (roomId) {
        this.chatService.getMessages(roomId).subscribe(messages => {
          this.chatRoomId = roomId;
          this.messages = messages;
          this.showChat = true;
        });
        this.chatService.getChatRoomById(roomId).subscribe(room => {
          this.selectedPropertyId = room.propertyId;
          this.selectedAgencyName = room.agencyId ? 'Agence...' : ''; // à adapter
        });
      }
    });
        
  }

  loadProperties(): void {
  const clientId = getUserIdFromToken();  

  this.propertyService.getAllProperties().subscribe(
    (data) => {
      this.properties = data;

      this.properties.forEach(property => {
        this.visibleImagesCountMap[property.id] = 2;

        // Récupération des infos de l'agence (nom + logo)
        this.userService.getAgencyById(property.agencyId).subscribe(
          (agency) => {
            console.log("agency", agency)
            property.agencyName = agency.agencyName;
            property.agencyProfilePicture = agency.user?.profilePicture;
            this.userId = agency.user!.id
            this.role = agency.user!.role || null
          },
          (error) => {
            console.error('Erreur lors du chargement de l\'agence pour la propriété', property.id, error);
            property.agencyName = 'Agence inconnue';
            property.agencyProfilePicture = ''; 
          }
        );

        // Vérification si le client a déjà un rendez-vous pour cette propriété
        this.appointmentService.hasExistingAppointment(clientId, property.id).subscribe(
          (exists: boolean) => {
            if (exists) {
              this.bookedProperties.push(property.id);
            }
          },
          (error) => {
            console.error(`Erreur lors de la vérification du RDV pour la propriété ${property.id}`, error);
          }
        );

        // Likes
        this.propertyService.getLikesCount(property.id).subscribe((count) => {
          property.likeCount = count;
        });

        this.propertyService.isLikedByUser(property.id, this.userId).subscribe((liked) => {
          property.isLiked = liked;
        });
      });
    },
    (error) => {
      console.error('Erreur lors du chargement des propriétés', error);
    }
  );
}

viewProperty(property: Property) {
  this.router.navigate(['/home/pages/apps/property', property.id]);
}


  optimizeImage(url: string, width: number, height: number): string {
    const MIN_SIZE = 400;

    if (width < MIN_SIZE || height < MIN_SIZE) {
      width = MIN_SIZE;
      height = MIN_SIZE;
    }

    return url.replace('/upload/', `/upload/w_${width},h_${height},c_fill/`);
  }


  viewDetails(propertyId: number): void {
    console.log(`Voir les détails de la propriété ID: ${propertyId}`);
  }
 
  

  toggleFavorite(property: Property): void {
  if (property.isLiked) {
    this.propertyService.unlikeProperty(property.id, this.userLike).subscribe(() => {
      property.isLiked = false;
      property.likeCount = Math.max(0, property.likeCount - 1);
      this.loadProperties();
    });
  } else {
    this.propertyService.likeProperty(property.id, this.userLike).subscribe(() => {
      property.isLiked = true;
      property.likeCount++;
      this.loadProperties();
    });
  }
}



  viewImage(images: string[], index: number): void {
    this.selectedImages = images;
    this.currentImageIndex = index;
  }

  changeImage(direction: number): void {
    const newIndex = this.currentImageIndex + direction;
    if (newIndex >= 0 && newIndex < this.selectedImages.length) {
      this.currentImageIndex = newIndex;
    }
  }

  closeImageView(): void {
    this.selectedImages = [];
  }
  toggleSeeMore(property: Property): void {
    const currentCount = this.visibleImagesCountMap[property.id];
    this.visibleImagesCountMap[property.id] = (currentCount === 2) ? property.images.length : 2;
  }
  getStatusLabel(status: string): string {
    switch (status) {
      case 'AVAILABLE':
        return 'Disponible';
      case 'RENTED':
        return 'Loué';
      case 'SOLD':
        return 'Vendu';
      default:
        return status;
    }
  }

  openChat(property: any): void {
    this.selectedPropertyId = property.id;
    this.selectedAgencyName = property.agencyName;
    this.showChat = true;
  }

  openChatFromRoomId(roomId: number) {
    this.chatService.getChatRoomById(roomId).subscribe(chatRoom => {
      this.selectedPropertyId = chatRoom.propertyId;
      this.showChat = true;

      this.propertyService.getPropertyById(chatRoom.propertyId).subscribe(property => {
        this.selectedAgencyName = property.agencyName ?? '';
      });
    });
  }
  
  onNotificationClick(notification: NotificationResponse) {
    if (notification.url) {
      const match = notification.url.match(/\/chat\/room\/(\d+)/);
      if (match) {
        const roomId = +match[1];

        this.chatService.getChatRoomById(roomId).subscribe({
          next: (room) => {
            this.selectedPropertyId = room.propertyId;
            this.showChat = true;

            // Récupère le nom de l'agence via PropertyService (si nécessaire)
            this.propertyService.getPropertyById(room.propertyId).subscribe({
              next: (property) => {
                this.selectedAgencyName = property.agencyName ?? 'Agence';
              },
              error: (err) => console.error("Erreur récupération propriété", err)
            });
          },
          error: (err) => {
            console.error("Impossible de charger la discussion", err);
          }
        });
      }
    }
  }

  closeChat(): void {
    this.showChat = false;
    this.selectedPropertyId = null;
  }
  getToday(): string {
    return new Date().toISOString().split('T')[0];
  }

  generateTimeSlots() {
    const startHour = 8; // début de la plage horaire (8h)
    const endHour = 18; // fin de plage (18h)
    const interval = 30; // intervalle en minutes

    const slots = [];
    for (let h = startHour; h < endHour; h++) {
      slots.push(`${this.pad(h)}:00`);
      slots.push(`${this.pad(h)}:30`);
    }
    this.timeSlots = slots;
  }

  pad(n: number): string {
    return n < 10 ? '0' + n : n.toString();
  }

  isUnavailable(time: string): boolean {
    if (!this.selectedDate) return false;

    const selectedDateStr = this.selectedDate;
    const slotStart = new Date(`${selectedDateStr}T${time}:00`);

    for (const booked of this.unavailableSlots) {
      const bookedStart = new Date(booked);
      const bufferBefore = new Date(bookedStart.getTime() - this.appointmentDurationMinutes * 60000 / 2);
      const bufferAfter = new Date(bookedStart.getTime() + this.appointmentDurationMinutes * 60000 / 2);

      // Si le créneau proposé commence entre bufferBefore et bufferAfter => indisponible
      if (slotStart >= bufferBefore && slotStart < bufferAfter) {
        return true;
      }
    }
    return false;
  }
  openAppointment(property: Property): void {
    this.selectedProperty = property;
    this.selectedDate = '';
    this.selectedTime = '';
    this.unavailableSlots = [];
    this.unavailableTimes = [];
    this.showAppointmentModal = true;
  }

  onDateChange(): void {
  if (!this.selectedProperty || !this.selectedDate) return;

  this.appointmentService.getUnavailableSlots(this.selectedProperty.agencyId).subscribe({
    next: (slots: string[]) => {
      this.unavailableSlots = slots.map(s => new Date(s));
      this.filterUnavailableTimesForSelectedDate();
    },
    error: () => {
      this.toastr.error("Erreur lors du chargement des créneaux indisponibles.", "Erreur");
    }
  });
}


  filterUnavailableTimesForSelectedDate(): void {
    if (!this.selectedDate) return;

    const selectedDay = this.selectedDate;

    // Filtrer uniquement les créneaux du jour sélectionné
    const slotsForDay = this.unavailableSlots.filter(slot => {
      return slot.toISOString().slice(0, 10) === selectedDay;
    });

    // Extraire les heures + désactiver 1h avant et 1h après (blocage d'1h autour)
    this.unavailableTimes = [];
    slotsForDay.forEach(slot => {
      const hour = slot.getHours();
      for (let offset = -1; offset <= 1; offset++) {
        const h = hour + offset;
        if (h >= 9 && h <= 18) {
          this.unavailableTimes.push((h < 10 ? '0' : '') + h + ':00');
        }
      }
    });
  }


  submitAppointment(): void {
  if (!this.selectedDate || !this.selectedTime || !this.selectedProperty) {
    this.toastr.warning("Veuillez remplir la date et l'heure.", "Attention");
    return;
  }

  const clientId = getUserIdFromToken();

  // 1. Récupérer l'agence avant de créer le rendez-vous
  this.userService.getAgencyById(this.selectedProperty.agencyId).subscribe({
    next: (agency) => {
      const request: AppointmentRequestDto = {
        propertyId: this.selectedProperty!.id,
        agencyId: agency.user?.id,
        clientId: clientId,
        appointmentDate: `${this.selectedDate}T${this.selectedTime}:00`,
      };

      // 2. Appeler le service pour créer le rendez-vous
      this.appointmentService.createAppointment(request).subscribe({
        next: () => {
          this.toastr.success("Rendez-vous pris avec succès !");
          this.loadProperties();
        },
        error: () => {
          this.toastr.error("Erreur lors de la création du rendez-vous.");
        }
      });
    },
    error: () => {
      this.toastr.error("Impossible de récupérer les informations de l'agence.");
    }
  });
}


checkExistingAppointment(propertyId: number): void {
  const clientId = getUserIdFromToken();
  this.appointmentService.hasExistingAppointment(clientId, propertyId).subscribe({
    next: (exists) => {
      if (exists) {
        this.bookedProperties.push(propertyId);
      }
    }
  });
}

loadRecommendedProperties(): void {
  const userId = getUserIdFromToken();
  this.propertyService.getRecommendedProperties(userId).subscribe((data) => {
    this.recommendedProperties = data;
    console.log("recommendedProperties : ",this.recommendedProperties)
  });
}

}

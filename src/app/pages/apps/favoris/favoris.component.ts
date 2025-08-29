import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { AppointmentRequestDto } from 'src/app/core/models/appointmentRequestDto.model';
import { Property } from 'src/app/core/models/property.model';
import { AppointmentService } from 'src/app/core/services/appointment.sevice';
import { ChatService } from 'src/app/core/services/chat.service';
import { PropertyService } from 'src/app/core/services/property.service';
import { UserService } from 'src/app/core/services/user.service';
import { getUserIdFromToken } from 'src/app/core/utils/jwt-helper';

@Component({
  selector: 'app-favoris',
  templateUrl: './favoris.component.html',
  styleUrls: ['./favoris.component.scss']
})
export class FavorisComponent implements OnInit {
  favorites: Property[] = [];
  selectedImages: string[] = [];
  currentImageIndex: number = 0;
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
  profilePictureUrl: string = '';
constructor(private http: HttpClient,
    private propertyService: PropertyService, private userService: UserService,private chatService: ChatService,
     private appointmentService: AppointmentService, private toastr: ToastrService){}

  ngOnInit(): void {
    this.loadFavorites();
    this.generateTimeSlots();
  }
  optimizeImage(url: string, width: number, height: number): string {
    return url.replace('/upload/', `/upload/w_${width},h_${height},c_fill/`);
  }

  loadFavorites(): void {
  const userId = getUserIdFromToken();

  // Récupérer les favoris
  this.propertyService.getFavoritesByUser(userId).subscribe({
    next: (data) => {
      this.favorites = data;

      // Pour chaque propriété favorite
      this.favorites.forEach((property) => {
        this.visibleImagesCountMap[property.id] = 2;

        // Récupérer l'agence liée à chaque propriété
        this.userService.getAgencyById(property.agencyId).subscribe({
          next: (agency) => {
            console.log("agency", agency);
            property.agencyName = agency.agencyName;
            property.agencyProfilePicture = agency.user?.profilePicture || '';
          },
          error: (error) => {
            console.error('Erreur lors du chargement de l\'agence pour la propriété', property.id, error);
            property.agencyName = 'Agence inconnue';
            property.agencyProfilePicture = '';
          }
        });

        // Récupérer le nombre de likes pour la propriété
        this.propertyService.getLikesCount(property.id).subscribe((count) => {
          property.likeCount = count;
        });

        // Vérifier si l'utilisateur a liké cette propriété
        this.propertyService.isLikedByUser(property.id, userId).subscribe((liked) => {
          property.isLiked = liked;
        });
      });
    },
    error: (error) => {
      console.error('Erreur lors du chargement des favoris', error);
      this.favorites = [];
    }
  });
}



  toggleFavorite(property: Property): void {
    const index = this.favorites.findIndex(fav => fav.id === property.id);
    if (index === -1) {
      this.favorites.push(property); 
    } else {
      this.favorites.splice(index, 1); 
    }
    localStorage.setItem('favorites', JSON.stringify(this.favorites)); 
  }
  removeFromFavorites(property: Property): void {
    this.favorites = this.favorites.filter(fav => fav.id !== property.id);
    localStorage.setItem('favorites', JSON.stringify(this.favorites));
  }

viewImage(images: string[], index: number): void {
    this.selectedImages = images;
    this.currentImageIndex = index;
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

  openAppointment(property: Property): void {
    this.selectedProperty = property;
    this.selectedDate = '';
    this.selectedTime = '';
    this.unavailableSlots = [];
    this.unavailableTimes = [];
    this.showAppointmentModal = true;
  }
closeImageView(): void {
    this.selectedImages = [];
  }
  toggleSeeMore(property: Property): void {
    const currentCount = this.visibleImagesCountMap[property.id];
    this.visibleImagesCountMap[property.id] = (currentCount === 2) ? property.images.length : 2;
  }

  changeImage(direction: number): void {
    const newIndex = this.currentImageIndex + direction;
    if (newIndex >= 0 && newIndex < this.selectedImages.length) {
      this.currentImageIndex = newIndex;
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
          this.loadFavorites();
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


}


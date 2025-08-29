import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import Swal from 'sweetalert2';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Agency } from 'src/app/core/models/agency.model';
import { HttpClient, HttpErrorResponse, HttpEvent, HttpEventType } from '@angular/common/http';
import { UserService } from 'src/app/core/services/user.service';
import { CloudinaryService } from 'src/app/core/services/cloudinary.service';
import { getUserEmailFromToken, getAgencyIdFromToken, getUserRoleFromToken, getUserIdFromToken } from 'src/app/core/utils/jwt-helper';
import { Payment } from 'src/app/core/models/payment.model';
import { SubscriptionService } from 'src/app/core/services/subscription.service';
import { PaymentService } from 'src/app/core/services/payment.service';
import { Subscription } from 'src/app/core/models/subscription.model';
import { User } from 'src/app/core/models/user.model';
import { PropertyService } from 'src/app/core/services/property.service';
import { Property } from 'src/app/core/models/property.model';
import { ToastrService } from 'ngx-toastr';
import { FollowService } from 'src/app/core/services/follow.service';
import { UserDTO } from 'src/app/core/models/userDto.model';
import { UserRes } from 'src/app/core/models/userRes.model';
import { ReviewService } from 'src/app/core/services/review.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})

/**
 * Profile Component
 */
export class ProfileComponent implements OnInit {

  isApproved: boolean = localStorage.getItem("approved") === "true";
  userRole: string = localStorage.getItem("userRole") || '';
  user: any = {};
  posts: any[] = [];
  isEditing: boolean = false;
  editProfileForm!: FormGroup;
  uploading: boolean = false;
  uploadProgress: number = 0;
  currentField: string = '';
  agency: Agency | null = null;
  profilePictureUrl: string = '';
  patenteUrl?: string = '';
  rneUrl?: string = '';
  cinUrl?: string = '';
  userId: number | null = null;
  userEmail: string | null = null;
  showAlert = false;
  alertType = '';
  alertMessage = '';
  subscriptions: Subscription[] = [];
  selectedSubscription: Subscription | null = null;
  isFollowing: boolean = false;
  isIndividual: boolean = false;
  isAgency: boolean = false;
  followerCount: number = 0;
  averageRating: number = 0;
  payment: Payment = {
    subscriptionId: 0,
    agencyId: getAgencyIdFromToken(),
    startDate: '',
    endDate: '',
    amount: 0,
    attachment: '',
    user: {
      id: 0,
      username: '',
      firstName: '',
      lastName: '',
      email: '',
      phoneNumber: ''
    }
  };
  calculatedEndDate?: Date;
  selectedFile?: File 
  properties: Property[] = [];
  agencyId: number = getAgencyIdFromToken();
  selectedImages: string[] = [];
  currentImageIndex: number = 0;
  visibleImagesCountMap: { [key: number]: number } = {};
  currentUserRole: string = getUserRoleFromToken(); 
  isCurrentUserProfile = false;
newReview: {
  rating: number,
  comment: string,
  agencyId: number,
  userId: number
} = {
  rating: 0,
  comment: '',
  agencyId: 0,
  userId: 0
};

constructor(private http: HttpClient,
    private fb: FormBuilder,
    private userService: UserService,
    private subscriptionService: SubscriptionService,
    private paymentService: PaymentService,
    private cloudinaryService: CloudinaryService,
    private propertyService: PropertyService,
    private toastr: ToastrService,
    private followService: FollowService,
    private route: ActivatedRoute,
    private reviewService: ReviewService) {
    this.editProfileForm = this.fb.group({
      firstName: [''],
      lastName: [''],
      email: [''],
      phoneNumber: [''],
      password: ['']
    });
  }
  ngOnInit(): void {
    const authToken = localStorage.getItem('authToken');
    if (!this.isAuthenticated()) {
      console.log('No auth token found, redirecting to login.');
      window.location.href = "/auth/login";
      return;
    }

    this.userEmail = getUserEmailFromToken() || null;
    const currentUserId = getUserIdFromToken();
    const currentUserRole = getUserRoleFromToken();
    this.isIndividual = currentUserRole === 'INDIVIDUAL';

    // Charger le profil visité
    const userIdParam = this.route.snapshot.paramMap.get('id');
    if (userIdParam) {
      const profileUserId = +userIdParam;
      this.isCurrentUserProfile = profileUserId === currentUserId;
      this.loadUser(profileUserId, currentUserId);
      this.loadProperties(profileUserId);
      this.loadAverageRating(profileUserId);
    }

    this.loadSubscriptions();
    
  }


  loadUser(profileUserId: number, currentUserId: number): void {
    console.log("loadUser appelée avec id:", profileUserId);
    this.userService.getUserById(profileUserId).subscribe({
      next: (data: UserRes) => {
        this.user = data;
        this.profilePictureUrl = data.profilePicture || 'assets/images/user.png';
        this.cinUrl = data.cinFile;
        this.patenteUrl = data.agencyDTO?.patenteFile;
        this.rneUrl = data.agencyDTO?.rneFile;
        this.getFollowerCount();

        const currentUserRole = getUserRoleFromToken();
        this.isIndividual = currentUserRole === 'INDIVIDUAL';
        this.isAgency = data.role === 'AGENCY';

        if (this.isIndividual && this.isAgency) {
          this.followService.isFollowing(currentUserId, data.id).subscribe(isFollow => {
            this.isFollowing = isFollow;
          });
        }
      },
      error: (error) => {
        console.error("Erreur lors du getUserById :", error);
        if (error.status) {
          console.error("Status HTTP:", error.status);
        }
        if (error.error) {
          console.error("Corps de la réponse erreur:", error.error);
        }
        alert("Erreur API : " + JSON.stringify(error));
      }

    });
  }



  loadSubscriptions(): void {
    this.subscriptionService.getAllSubscriptions().subscribe(data => {
      this.subscriptions = data;
    });
  }
  isAuthenticated(): boolean {
    return !!localStorage.getItem('authToken');
  }
  onSubscriptionChange(): void {

    const selectedSubscription = this.subscriptions.find(sub => sub.id === Number(this.payment.subscriptionId));
    if (selectedSubscription && this.payment.startDate) {
      const start = new Date(this.payment.startDate);
      const end = new Date(start);
      end.setMonth(start.getMonth() + selectedSubscription.durationInMonths);

      const formattedEndDate = end.toISOString().split('T')[0];

      this.calculatedEndDate = end;
      this.payment.endDate = formattedEndDate;
      this.payment.amount = selectedSubscription.price;
    }
  }



  fetchUserProfileByEmail(email: string): void {
    this.userService.getUserByEmail(email).subscribe({
      next: (data: any) => {
        this.user = data;
        console.log("User profile fetched:", this.user);

        if (this.user?.role === 'AGENCY' && this.user?.agency) {
          this.agency = this.user.agency;
          console.log("Agency fetched:", this.agency);
        }
      },
      error: (error) => {
        console.error('Error fetching user profile:', error);
      }
    });


  }

  getFollowerCount(): void {
  this.followService.getFollowersCount(this.user.id).subscribe({
    next: count => {
      this.followerCount = count;
      console.log("Follower count:", count);
    },
    error: err => {
      console.error("Erreur follower count:", err);
    }
  });
}





  editProfile(): void {
    this.isEditing = true;
    this.editProfileForm.patchValue({
      firstName: this.user.firstName,
      lastName: this.user.lastName,
      email: this.user.email,
    });
  }

  onSubmit(): void {
    if (this.editProfileForm.valid) {
      const updatedUser = this.editProfileForm.value;
      this.userService.updateUser(this.user.id, updatedUser).subscribe({
        next: (data: any) => {
          this.user = data;
          this.isEditing = false;
        },
        error: (error) => {
          console.error('Error updating profile:', error);
        }
      });
    }
  }

  onCloseAlert(): void {
    this.showAlert = false;
  }



  isAgencyRole(): boolean {
    return this.userRole === 'AGENCY';
  }

  isUserApproved(): boolean {
    return this.user?.approved === true;
  }

  triggerFileInput(field: string): void {
    const fileInput = document.getElementById(`${field}Input`) as HTMLInputElement;
    if (fileInput) {
      fileInput.click();
    }
  }

onFileSelected(event: Event): void {
  const fileInput = event.target as HTMLInputElement;
  if (fileInput.files && fileInput.files.length > 0) {
    this.selectedFile = fileInput.files[0];
  }
}

  validatePayment(): void {
  if (!this.payment.subscriptionId || !this.payment.startDate || !this.payment.amount) {
    console.warn('Formulaire incomplet');
    return;
  }

  this.paymentService.createPayment(this.payment, this.selectedFile).subscribe({
    next: (response) => {
      console.log('Paiement ajouté avec succès :', response);
      this.alertType = 'success';
      this.alertMessage = 'Le paiement effectué avec succès.';
      this.showAlert = true;
    },
    error: (err) => {
      console.error('Erreur lors de l’ajout du paiement :', err);
      this.alertType = 'danger';
      this.alertMessage = 'Erreur de paiement.';
      this.showAlert = true;
    }
  });
}


 


  loadProperties(userIdParam: number): void {
  this.userService.getUserById(userIdParam).subscribe({
    next: (userData: UserRes) => {
      const agencyId = userData.agencyDTO?.id;

      if (agencyId) {
        this.propertyService.getPropertyByAgencyId(agencyId).subscribe(
          (data: Property[]) => {
            this.properties = data;

            // 🔁 Pour chaque propriété, charger le nom de l’agence
            this.properties.forEach(property => {
              this.userService.getAgencyById(property.agencyId).subscribe(
                agency => {
                  property.agencyName = agency.agencyName;
                },
                error => {
                  console.error('Erreur lors du chargement de l’agence', error);
                }
              );
            });
          },
          error => {
            console.error('Erreur lors du chargement des propriétés', error);
            this.toastr.error('Erreur lors du chargement des propriétés', 'Erreur');
          }
        );
      } else {
        console.warn("Aucune agence trouvée pour cet utilisateur.");
        this.properties = [];
      }
    },
    error: error => {
      console.error('Erreur lors de la récupération de l’utilisateur', error);
      this.toastr.error('Impossible de charger les informations de l’agence', 'Erreur');
    }
  });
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

  optimizeImage(url: string, width: number, height: number): string {
    const MIN_SIZE = 400;

    if (width < MIN_SIZE || height < MIN_SIZE) {
      width = MIN_SIZE;
      height = MIN_SIZE;
    }

    return url.replace('/upload/', `/upload/w_${width},h_${height},c_fill/`);
  }

  viewImage(images: string[], index: number): void {
    this.selectedImages = images;
    this.currentImageIndex = index;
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




  /**
   * Swiper setting
   */
  config = {
    slidesPerView: 1,
    initialSlide: 0,
    spaceBetween: 25,
    breakpoints: {
      768: {
        slidesPerView: 2,
      },
      1200: {
        slidesPerView: 3,
      }
    }
  };

  toggleFollow(): void {
    const currentUserId = getUserIdFromToken();
    const agencyId = this.user.id;

    if (this.isFollowing) {
      this.followService.unfollowAgency(currentUserId, agencyId).subscribe(() => {
        this.isFollowing = false;
        this.getFollowerCount();
        this.refreshIsFollowing(currentUserId, agencyId);

      });
    } else {
      this.followService.followAgency(currentUserId, agencyId).subscribe(() => {
        this.isFollowing = true;
        this.getFollowerCount();
        this.refreshIsFollowing(currentUserId, agencyId);
      });
    }
  }

  refreshIsFollowing(currentUserId: number, agencyId: number) {
    this.followService.isFollowing(currentUserId, agencyId).subscribe(isFollow => {
      this.isFollowing = isFollow;
    });
  }

  loadAverageRating(agencyId: number): void {
  this.reviewService.getAverageRating(agencyId).subscribe({
    next: (avg) => {
      this.averageRating = avg;
    },
    error: () => {
      console.warn("Erreur lors de la récupération de la note moyenne.");
      this.averageRating = 0; 
    }
  });
}


}

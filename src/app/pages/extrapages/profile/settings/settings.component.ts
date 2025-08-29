import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { UserService } from 'src/app/core/services/user.service';
import { CloudinaryService } from 'src/app/core/services/cloudinary.service';
import { User } from 'src/app/core/models/user.model';
import Swal from 'sweetalert2';
import { UserUpdateRequest } from 'src/app/core/models/userUpdateRequest.model';
import { jwtDecode } from 'jwt-decode';
import { ChangePasswordRequest } from 'src/app/core/models/changePasswordRequest.model';
import { getUserEmailFromToken, getUserIdFromToken, getUserRoleFromToken } from 'src/app/core/utils/jwt-helper';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss']
})
export class SettingsComponent implements OnInit {
  editProfileForm!: FormGroup;
  changePasswordForm!: FormGroup;
  profilePictureUrl: string = '';
  userData: User | null = null;
  userId: number | null = null;
  user: any = {};
  userRole: string = '';
  userEmail: string | null = null;
  uploading: boolean = false;
  uploadProgress: number = 0;
  showAlert = false;
  alertType = '';
  alertMessage = '';
  selectedFiles: { [key: string]: File | null } = {
    cinFile: null,
    rneFile: null,
    patenteFile: null
  };

  constructor(
    private http: HttpClient,
    private fb: FormBuilder,
    private userService: UserService,
    private toastr: ToastrService, private router: Router
  ) { }

  ngOnInit(): void {
    const authToken = localStorage.getItem('authToken');
    if (authToken) {
      this.userEmail = getUserEmailFromToken() || null;

      if (this.userEmail) {
        this.userService.getUserByEmail(this.userEmail).subscribe((user: User) => {
          this.userData = user;
          this.userId = user.id ?? null;
          this.profilePictureUrl = user.profilePicture || 'assets/images/user.png';
          if (!this.userData.agencyDTO) {
            this.userData.agencyDTO = { agencyName: '', rneFile: '', patenteFile: '' };
          }

          this.populateForm(user);
          console.log(`The user id is ${this.userId}`);
        });
      }
    }
    this.userRole = getUserRoleFromToken() || '';

    this.editProfileForm = this.fb.group({
      id: [''],
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phoneNumber: ['', Validators.required],
      role: [{ value: this.userRole, disabled: true }],
      cinFile: [null],
      agencyName: ['', Validators.required],
      rneFile: [null],
      patenteFile: [null]
    });

    this.changePasswordForm = this.fb.group({
      oldPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required]
    });
  }


  private populateForm(user: User): void {
    this.editProfileForm.patchValue({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phoneNumber: user.phoneNumber,
      role: this.userRole,
      cinFile: user.cinFile || null,
      agencyName: user.agencyDTO?.agencyName || '',
      rneFile: user.agencyDTO?.rneFile || '',
      patenteFile: user.agencyDTO?.patenteFile || ''
    });
  }

  get agencyName(): string | undefined {
    return this.userData?.agencyDTO?.agencyName;
  }

  set agencyName(value: string | undefined) {
    if (this.userData && this.userData.agencyDTO) {
      this.userData.agencyDTO.agencyName = value;
    }
  }

  triggerFileInput(field: string): void {
    const fileInput = document.getElementById(field) as HTMLInputElement;
    if (fileInput) {
      fileInput.click();
    }
  }

  handleFileSelection(event: any, field: string): void {
    const file = event.target.files[0];
    if (file) {
      this.selectedFiles[field] = file;
      this.alertType = 'info';
      this.alertMessage = `Le fichier ${file.name} a été sélectionné.`;
      this.showAlert = true;
    }
  }

  previewFiles(): void {
    let fileList = '';
    Object.keys(this.selectedFiles).forEach((field) => {
      if (this.selectedFiles[field]) {
        fileList += `${field}: ${this.selectedFiles[field]?.name}\n`;
      }
    });

    if (fileList) {
      this.alertType = 'info';
      this.alertMessage = `Fichiers sélectionnés: ${fileList}.`;
      this.showAlert = true;
    } else {
      this.alertType = 'info';
      this.alertMessage = 'Aucun fichier sélectionné.';
      this.showAlert = true;
    }
  }

onProfileImageSelected(event: Event): void {
  const input = event.target as HTMLInputElement;
  if (input.files && input.files[0]) {
    const file = input.files[0];
    this.userId = getUserIdFromToken();
    this.userService.uploadProfilePicture(this.userId, file).subscribe({
      next: (res) => {
        this.toastr.success('Photo de profil mise à jour avec succès');
        this.profilePictureUrl = res.profilePictureUrl;

      },
      error: () => {
        this.toastr.error('Erreur lors de l\'upload de la photo de profil');
      }
    });
  }
}


  onSubmit(): void {
    if (this.editProfileForm.valid && this.userId !== null) {
      const formValues = this.editProfileForm.value;

      const formData = new FormData();
      formData.append('firstName', formValues.firstName);
      formData.append('lastName', formValues.lastName);
      formData.append('email', formValues.email);
      formData.append('phoneNumber', formValues.phoneNumber);
      formData.append('role', this.userRole);
      formData.append('isPaymentApproved', String(formValues.isPaymentApproved || false));

      // Ajouter le fichier CIN s'il existe
      if (this.selectedFiles['cinFile']) {
        formData.append('cinFile', this.selectedFiles['cinFile']!);
      }

      // Si rôle AGENCY, vérifier et ajouter les infos agence
      if (this.userRole === 'AGENCY') {
        const agencyName = formValues.agencyName?.trim();
        if (!agencyName) {
          this.toastr.error('Le nom de l\'agence est requis.', 'Erreur');
          return;
        }
        formData.append('agencyName', agencyName);

        if (this.selectedFiles['rneFile']) {
          formData.append('rneFile', this.selectedFiles['rneFile']!);
        }

        if (this.selectedFiles['patenteFile']) {
          formData.append('patenteFile', this.selectedFiles['patenteFile']!);
        }
      }

      // Appel service updateUser
      this.userService.updateUser(this.userId, formData).subscribe({
        next: (data) => {
          this.toastr.success('Profil mis à jour avec succès.', 'Succès');
          this.user = data;
          this.router.navigate(['/home/pages/extra/profile']);
        },
        error: (error) => {
          this.toastr.error('Erreur lors de la mise à jour du profil.', 'Erreur');
          console.error('Update failed:', error);
        }
      });
    }
  }




  onChangePasswordSubmit(): void {
    if (this.changePasswordForm.invalid) {
      return;
    }

    const { oldPassword, newPassword, confirmPassword } = this.changePasswordForm.value;

    if (newPassword !== confirmPassword) {
      this.toastr.error('Les mots de passe ne correspondent pas.', 'Erreur');
      return;
    }

    if (this.userId) {
      const changePasswordRequest: ChangePasswordRequest = {
        oldPassword,
        newPassword,
        confirmPassword
      };

      this.userService.changePassword(this.userId, changePasswordRequest).subscribe(
        (response) => {
          if (response.success) {
            this.toastr.success(response.message, 'Succès');
          } else {
            this.toastr.error(response.message, 'Erreur');
          }
        },
        (error) => {
          this.toastr.error(error, 'Erreur');
          console.error('Error details:', error);
        }
      );


    } else {
      console.error("id n\'existe pas");
    }
  }

  onCloseAlert(): void {
    this.showAlert = false;
  }
}

import { Component, OnInit } from '@angular/core';
import { FormBuilder, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';

// Register Auth

import { UserService } from '../../core/services/user.service';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { SubscriptionService } from 'src/app/core/services/subscription.service';
import { Subscription } from 'src/app/core/models/subscription.model';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})

/**
 * Register Component
 */
export class RegisterComponent implements OnInit {
  signUpForm;
  hidePassword = true;
  showAlert = false;
  alertType = ''; 
  alertMessage = '';
   subscriptions: Subscription[] = [];
  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private router: Router,
    private subscriptionService: SubscriptionService
  ) {
    this.signUpForm = this.fb.group({
      role: ['INDIVIDUAL', Validators.required],
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      phoneNumber: ['', Validators.required],
      agencyName: [''],
      subscriptionId: [''],
    });
  }
  ngOnInit(): void {
    this.loadSubscriptions(); 
  }
  onSubmit(): void {
    if (this.signUpForm.invalid) return;

    const formData = this.signUpForm.value;

    if (formData.role === 'AGENCY') {
      const agencyData = {
       
          firstName: formData.firstName ?? '',
          lastName: formData.lastName ?? '',
          email: formData.email ?? '',
          password: formData.password ?? '',
          phoneNumber: formData.phoneNumber ?? '',
          role: formData.role,
          agencyName: formData.agencyName ?? '',
          subscriptionId: formData.subscriptionId ?? '',
      };
      this.userService.createUserAgency(agencyData).subscribe(
        (response) => this.handleSuccess(response),
        (error) => this.handleError(error)
      );
    } else {
      const userData = {
        id:0,
        firstName: formData.firstName ?? '',
        lastName: formData.lastName ?? '',
        email: formData.email ?? '',
        password: formData.password ?? '',
        phoneNumber: formData.phoneNumber ?? '',
        role: formData.role,
      };

      this.userService.createUser(userData).subscribe(
        (response) => this.handleSuccess(response),
        (error) => this.handleError(error)
      );
    }
  }

  private handleSuccess(response: any) {
    this.alertType = 'success';
          this.alertMessage = 'Vérifiez votre email pour le code de validation. ';
          this.showAlert = true;  
  }

  private handleError(error: any) {
    this.alertType = 'danger';
          this.alertMessage = `Erreur lors de l'inscription!`;
          this.showAlert = true;      
  }

  onCloseAlert(): void {
    this.showAlert = false;
  }

  navigateToLogin() {
    this.router.navigate(['/auth/login']);
  }
  loadSubscriptions(): void {
      this.subscriptionService.getAllSubscriptions().subscribe(
        (data: Subscription[]) => {
          this.subscriptions = data;
        },
        error => {
          console.error('Erreur lors de la récupération des abonnements', error);
        }
      );
    }
}

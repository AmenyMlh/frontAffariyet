import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/core/services/auth.service';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.scss']
})
export class ForgotPasswordComponent implements OnInit {
  forgotPasswordForm: FormGroup;
  showAlert = false;
  alertType = ''; 
  alertMessage = '';
  constructor(private fb: FormBuilder, private authService: AuthService, private router: Router) {
    this.forgotPasswordForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  ngOnInit(): void {}

  onForgotPassword() {
    if (this.forgotPasswordForm.valid) {
      const email = this.forgotPasswordForm.value.email;
      this.authService.forgotPassword(email).subscribe(
        (response) => {
          this.alertType = 'success';
          this.alertMessage = 'Le lien de réinitialisation a été envoyé avec succès.';
          this.showAlert = true;        
        },
        (error) => {
          this.alertType = 'danger';
          this.alertMessage = 'Utilisateur introuvable.';
          this.showAlert = true;        }
      );
    }
  }
  onCloseAlert(): void {
    this.showAlert = false;
  }
  navigateToLogin() {
    this.router.navigate(['/auth/login']);
  }
}

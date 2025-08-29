import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';

// Login Auth
import { AuthService } from 'src/app/core/services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})

/**
 * Login Component
 */
export class LoginComponent {
  signInForm;
  submitted = false;
  fieldTextType!: boolean;
  error = '';
  returnUrl!: string;
  constructor(private fb: FormBuilder, private authService: AuthService, private router: Router) {
    this.signInForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    });
  }
  get f() { return this.signInForm.controls; }
  onSubmit(): void { 
    if (this.signInForm.valid) {
      this.authService.signIn(this.signInForm.value).subscribe(
        response => {
          console.log('Réponse de connexion:', response);
          
          if (response.user && response.user.id) {         
             console.log('Réponse de connexion:', response);

          } else {
            console.error("User ID manquant dans la réponse !");
          }
        },
        error => {
          console.error('Erreur de connexion:', error);
        }
      );
    }
  }
  
  toggleFieldTextType() {
    this.fieldTextType = !this.fieldTextType;
  }
  onForgotPassword() {
    this.router.navigate(['/auth/forgot-password']);
  }
  navigateToLogin() {
    this.router.navigate(['/auth/login']);
  }
}

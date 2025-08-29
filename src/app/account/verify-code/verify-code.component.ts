import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UserService } from 'src/app/core/services/user.service';
import { delay, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-verify-code',
  templateUrl: './verify-code.component.html',
  styleUrls: ['./verify-code.component.scss']
})
export class VerifyCodeComponent implements OnInit{
  verifyCodeForm!: FormGroup;
  isLoading: boolean = false;
  verificationCode: string = '';
  email: string = '';
  showAlert = false;
  alertType = ''; 
  alertMessage = '';
  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.verifyCodeForm = this.fb.group({
      verificationCode: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(6)]],
      email: [{ value: '', disabled: true }] 
    });
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.verificationCode = params['verificationCode'] || '';
      this.email = params['email'] || '';

      if (this.verificationCode) {
        this.verifyCodeForm.patchValue({
          verificationCode: this.verificationCode,
          email: this.email
        });
      }
    });
    this.onVerify();
  }

  onVerify(): void {
    if (this.verifyCodeForm.valid) {
      const { verificationCode } = this.verifyCodeForm.value;
      console.log('Code à vérifier:', verificationCode);  // Affiche le code à vérifier
  
      this.isLoading = true;  
      of(null).pipe(
        delay(5000),  
        switchMap(() => this.userService.verifyCode(this.email, verificationCode))
      ).subscribe(
        response => {
          console.log('Réponse du backend:', response);  // Affiche la réponse du backend
          this.isLoading = false;  
          this.alertType = 'success';
          this.alertMessage = 'Le code a été vérifié avec succès.';
          this.showAlert = true;  
          this.router.navigate(['/home']);
        },
        error => {
          console.error('Erreur lors de la vérification du code', error);  // Affiche l'erreur
          this.isLoading = false;  
          this.alertType = 'danger';
          this.alertMessage = 'Le code n\'est pas valide. Veuillez réessayer !';
          this.showAlert = true;   
        }
      );
    }
  }
  
  onCloseAlert(): void {
    this.showAlert = false;
  }
}

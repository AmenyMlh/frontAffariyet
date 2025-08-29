import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from 'src/app/core/services/auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.scss']
})
export class ResetPasswordComponent implements OnInit {
  resetPasswordForm: FormGroup;
  email!: string;
  resetToken!: string;
  disabled: boolean= true;
  showAlert = false;
  alertType = ''; 
  alertMessage = '';
  isEmailDisabled: boolean = true;
  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.resetPasswordForm = this.fb.group(
      {
        email: ['', [Validators.required, Validators.email]],
        newPassword: ['', [Validators.required, Validators.minLength(8)]],
        confirmPassword: ['', [Validators.required]]
      },
      { validators: this.passwordMatcher }
    );
  }
  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      this.email = params['email'];
      this.resetToken = params['resetToken']; 
      this.resetPasswordForm.patchValue({ email: this.email });
    });
  }

  passwordMatcher(group: FormGroup) {
    const newPassword = group.get('newPassword')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;
    return newPassword === confirmPassword ? null : { passwordMismatch: true };
  }

  onResetPassword() {
    if (this.resetPasswordForm.valid) {
      const { newPassword } = this.resetPasswordForm.value;
      this.authService.resetPassword(this.email, this.resetToken, newPassword).subscribe(
        (response) => {
          this.alertType = 'success';
          this.alertMessage = response.message;
          this.showAlert = true;  
          this.router.navigate(['/auth/login']);
        },
        (error) => {
          this.alertType = 'danger';
          this.alertMessage = error;
          this.showAlert = true;   
        }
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

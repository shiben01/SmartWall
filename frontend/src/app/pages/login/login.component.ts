import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  public authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  loginForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]]
  });

  errorMessage = '';
  isLoading = false;

  fillDemoUser(): void {
    this.loginForm.patchValue({
      email: 'demo@smartwall.com',
      password: 'Demo@123'
    });
  }

  fillAdmin(): void {
    this.loginForm.patchValue({
      email: 'admin@smartwall.com',
      password: 'Admin@123'
    });
  }

  onSubmit(): void {
    const rawEmail = (this.loginForm.value.email || '').trim();
    this.loginForm.patchValue({ email: rawEmail });

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.authService.setSessionMessage(null);

    this.authService.login(this.loginForm.value).subscribe({
      next: (res) => {
        this.isLoading = false;
        if (!res?.success || !res?.token || !res?.user) {
          this.errorMessage = res?.message || 'Unexpected login response from server.';
          return;
        }
        const returnUrl = this.route.snapshot.queryParams['returnUrl'] || (res.user.role === 'Admin' ? '/admin' : '/studio/upload');
        this.router.navigateByUrl(returnUrl);
      },
      error: (err) => {
        this.isLoading = false;
        const serverMsg =
          err.error?.message ||
          (typeof err.error === 'string' && err.error.trim().length < 200 ? err.error : null);
        this.errorMessage = serverMsg || `Login failed (${err.status || 'network error'}). Please verify email and password.`;
      }
    });
  }
}

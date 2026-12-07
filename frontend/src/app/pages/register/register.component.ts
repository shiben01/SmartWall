import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  registerForm: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', [Validators.required]]
  });

  errorMessage = '';
  isLoading = false;

  onSubmit(): void {
    const rawName = (this.registerForm.value.name || '').trim();
    const rawEmail = (this.registerForm.value.email || '').trim();
    this.registerForm.patchValue({ name: rawName, email: rawEmail });

    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    const { name, email, password, confirmPassword } = this.registerForm.value;

    if (password !== confirmPassword) {
      this.errorMessage = 'Passwords do not match.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.authService.register({ name, email, password }).subscribe({
      next: (res) => {
        this.isLoading = false;
        if (!res?.success || !res?.token) {
          this.errorMessage = res?.message || 'Unexpected registration response from server.';
          return;
        }
        this.router.navigate(['/studio/upload']);
      },
      error: (err) => {
        this.isLoading = false;
        const serverMsg =
          err.error?.message ||
          (typeof err.error === 'string' && err.error.trim().length < 200 ? err.error : null);
        this.errorMessage = serverMsg || `Registration failed (${err.status || 'network error'}). Please try again.`;
      }
    });
  }
}

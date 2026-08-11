import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="auth-page section">
      <div class="container max-w-500">
        <div class="card auth-card shadow-xl">
          <!-- Auth Header -->
          <div class="auth-header text-center mb-4">
            <div class="logo-icon mx-auto mb-2"><i class="fa-solid fa-heart-pulse"></i></div>
            <h2 class="text-2xl font-bold">{{ mode() === 'login' ? 'Welcome Back to MediCare' : 'Create Your MediCare Account' }}</h2>
            <p class="text-muted text-sm mt-1">
              {{ mode() === 'login' ? 'Log in to access your appointments & medical records.' : 'Join thousands of patients & healthcare professionals.' }}
            </p>
          </div>

          <!-- Mode Switcher -->
          <div class="auth-tabs mb-4">
            <button [class.active]="mode() === 'login'" (click)="mode.set('login')" class="tab-btn">Login</button>
            <button [class.active]="mode() === 'register'" (click)="mode.set('register')" class="tab-btn">Register</button>
          </div>

          <!-- Alert Error Banner -->
          <div *ngIf="errorMessage()" class="alert alert-danger mb-3">
            <i class="fa-solid fa-triangle-exclamation"></i> {{ errorMessage() }}
          </div>

          <!-- Login Form -->
          <form *ngIf="mode() === 'login'" (ngSubmit)="onLogin()">
            <div class="form-group">
              <label class="form-label">Email Address</label>
              <input type="email" [(ngModel)]="loginEmail" name="loginEmail" required class="form-control" placeholder="name@example.com" />
            </div>

            <div class="form-group">
              <label class="form-label">Password</label>
              <input type="password" [(ngModel)]="loginPassword" name="loginPassword" required class="form-control" placeholder="••••••••" />
            </div>

            <button type="submit" [disabled]="loading()" class="btn btn-primary btn-lg w-full mt-3">
              <i *ngIf="loading()" class="fa-solid fa-circle-notch fa-spin"></i>
              Log In
            </button>
          </form>

          <!-- Register Form -->
          <form *ngIf="mode() === 'register'" (ngSubmit)="onRegister()">
            <!-- Role Selection -->
            <div class="form-group">
              <label class="form-label">I want to register as a:</label>
              <div class="grid-2">
                <button type="button" [class.selected]="regRole === 'patient'" (click)="regRole = 'patient'" class="role-selector-btn">
                  <i class="fa-solid fa-user-heart"></i> Patient
                </button>
                <button type="button" [class.selected]="regRole === 'doctor'" (click)="regRole = 'doctor'" class="role-selector-btn">
                  <i class="fa-solid fa-user-doctor"></i> Doctor
                </button>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Full Name *</label>
              <input type="text" [(ngModel)]="regName" name="regName" required class="form-control" placeholder="John Doe" />
            </div>

            <div class="form-group">
              <label class="form-label">Email Address *</label>
              <input type="email" [(ngModel)]="regEmail" name="regEmail" required class="form-control" placeholder="john@example.com" />
            </div>

            <div class="form-group">
              <label class="form-label">Phone Number *</label>
              <input type="tel" [(ngModel)]="regPhone" name="regPhone" required class="form-control" placeholder="+1 555-0199" />
            </div>

            <div class="form-group">
              <label class="form-label">Password *</label>
              <input type="password" [(ngModel)]="regPassword" name="regPassword" required class="form-control" placeholder="••••••••" />
            </div>

            <!-- Additional Doctor Fields -->
            <div *ngIf="regRole === 'doctor'" class="doctor-fields-box p-3 card bg-main mb-3">
              <h4 class="text-sm font-bold mb-2">Doctor Professional Credentials</h4>
              <div class="form-group">
                <label class="form-label">Qualification *</label>
                <input type="text" [(ngModel)]="regQual" name="regQual" class="form-control" placeholder="MD, FACC" />
              </div>
              <div class="form-group">
                <label class="form-label">License Number *</label>
                <input type="text" [(ngModel)]="regLicense" name="regLicense" class="form-control" placeholder="LIC-99201" />
              </div>
            </div>

            <button type="submit" [disabled]="loading()" class="btn btn-primary btn-lg w-full mt-3">
              <i *ngIf="loading()" class="fa-solid fa-circle-notch fa-spin"></i>
              Create {{ regRole === 'doctor' ? 'Doctor' : 'Patient' }} Account
            </button>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .max-w-500 { max-width: 500px; margin: 0 auto; }

    .logo-icon {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      background: linear-gradient(135deg, var(--primary), var(--secondary));
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
    }

    .mx-auto { margin-left: auto; margin-right: auto; }

    .auth-tabs {
      display: flex;
      border-bottom: 2px solid var(--border-light);
    }

    .tab-btn {
      flex: 1;
      padding: 0.75rem;
      font-weight: 700;
      font-size: 1rem;
      background: transparent;
      border: none;
      color: var(--text-muted);
      cursor: pointer;
      border-bottom: 2px solid transparent;
      margin-bottom: -2px;
    }

    .tab-btn.active {
      color: var(--primary);
      border-bottom-color: var(--primary);
    }

    .role-selector-btn {
      padding: 0.85rem;
      font-weight: 700;
      border: 1.5px solid var(--border-light);
      border-radius: var(--radius-md);
      background: white;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
    }

    .role-selector-btn.selected {
      border-color: var(--primary);
      background: var(--primary-light);
      color: var(--primary);
    }

    .alert {
      padding: 0.75rem 1rem;
      border-radius: var(--radius-md);
      font-size: 0.9rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .alert-danger {
      background: var(--danger-bg);
      color: #b91c1c;
    }

    .w-full { width: 100%; }
    .bg-main { background: var(--bg-main); }
  `]
})
export class AuthComponent {
  mode = signal<'login' | 'register'>('login');
  loading = signal(false);
  errorMessage = signal('');

  loginEmail = '';
  loginPassword = '';

  regRole = 'patient';
  regName = '';
  regEmail = '';
  regPhone = '';
  regPassword = '';
  regQual = '';
  regLicense = '';

  constructor(private authService: AuthService, private router: Router) {}

  fillDemo(role: 'patient' | 'doctor' | 'admin'): void {
    this.mode.set('login');
    if (role === 'patient') {
      this.loginEmail = 'patient.john@medicare.com';
      this.loginPassword = 'Patient@123';
    } else if (role === 'doctor') {
      this.loginEmail = 'doctor.sarah@medicare.com';
      this.loginPassword = 'Doctor@123';
    } else if (role === 'admin') {
      this.loginEmail = 'admin@medicare.com';
      this.loginPassword = 'Admin@123';
    }
  }

  onLogin(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.authService.login({ email: this.loginEmail, password: this.loginPassword }).subscribe({
      next: (res) => {
        this.loading.set(false);
        if (res.success) {
          const role = res.user.role;
          if (role === 'doctor') this.router.navigate(['/doctor/dashboard']);
          else if (role === 'admin') this.router.navigate(['/admin/dashboard']);
          else this.router.navigate(['/patient/dashboard']);
        }
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(err.error?.message || 'Invalid email or password credentials.');
      }
    });
  }

  onRegister(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    const payload = {
      name: this.regName,
      email: this.regEmail,
      phone: this.regPhone,
      password: this.regPassword,
      role: this.regRole,
      qualification: this.regQual,
      license_number: this.regLicense
    };

    this.authService.register(payload).subscribe({
      next: (res) => {
        this.loading.set(false);
        if (res.success) {
          alert(res.message);
          this.router.navigate(['/patient/dashboard']);
        }
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(err.error?.message || 'Registration failed.');
      }
    });
  }
}

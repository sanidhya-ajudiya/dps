import { Routes } from '@angular/router';
import { LandingComponent } from './landing/landing.component';
import { DoctorSearchComponent } from './doctors/doctor-search.component';
import { DoctorProfileComponent } from './doctors/doctor-profile.component';
import { BookingWizardComponent } from './appointments/booking-wizard.component';
import { PatientDashboardComponent } from './patient/patient-dashboard.component';
import { DoctorDashboardComponent } from './doctor/doctor-dashboard.component';
import { AdminDashboardComponent } from './admin/admin-dashboard.component';
import { AuthComponent } from './auth/auth.component';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  { path: '', component: LandingComponent },
  { path: 'doctors', component: DoctorSearchComponent },
  { path: 'doctors/:id', component: DoctorProfileComponent },
  { path: 'appointments/book/:doctorId', component: BookingWizardComponent },
  { path: 'auth/login', component: AuthComponent },
  { path: 'auth/register', component: AuthComponent },
  { path: 'patient/dashboard', component: PatientDashboardComponent, canActivate: [authGuard] },
  { path: 'patient/profile', component: PatientDashboardComponent, canActivate: [authGuard] },
  { path: 'doctor/dashboard', component: DoctorDashboardComponent, canActivate: [authGuard], data: { roles: ['doctor', 'admin'] } },
  { path: 'admin/dashboard', component: AdminDashboardComponent, canActivate: [authGuard, roleGuard], data: { roles: ['admin'] } },
  { path: '**', redirectTo: '' }
];

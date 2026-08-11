import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { AppointmentService } from '../core/services/appointment.service';
import { Appointment } from '../core/models/models';

@Component({
  selector: 'app-patient-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="dashboard-wrapper">
      <!-- Sidebar Navigation -->
      <aside class="dashboard-sidebar">
        <div class="sidebar-header">
          <div class="user-avatar-circle">
            <i class="fa-solid fa-user text-primary text-xl"></i>
          </div>
          <div>
            <strong class="user-name">{{ authService.currentUser()?.name }}</strong>
            <span class="block text-xs text-muted">Patient Portal</span>
          </div>
        </div>

        <nav class="sidebar-nav">
          <button [class.active]="activeTab() === 'overview'" (click)="activeTab.set('overview')">
            <i class="fa-solid fa-grid-2 me-2"></i> Overview
          </button>
          <button [class.active]="activeTab() === 'appointments'" (click)="activeTab.set('appointments')">
            <i class="fa-solid fa-calendar-check me-2"></i> My Appointments
          </button>
          <button [class.active]="activeTab() === 'favorites'" (click)="activeTab.set('favorites')">
            <i class="fa-solid fa-heart me-2 text-danger"></i> Favorite Doctors
          </button>
          <button [class.active]="activeTab() === 'notifications'" (click)="activeTab.set('notifications')">
            <i class="fa-solid fa-bell me-2 text-amber"></i> Notifications
          </button>
          <button [class.active]="activeTab() === 'profile'" (click)="activeTab.set('profile')">
            <i class="fa-solid fa-user-gear me-2"></i> Settings
          </button>
        </nav>
      </aside>

      <!-- Main Dashboard Content -->
      <main class="dashboard-content">
        <!-- Overview Tab -->
        <div *ngIf="activeTab() === 'overview'">
          <!-- Welcome Banner -->
          <div class="welcome-banner card mb-4 flex-between align-center">
            <div>
              <h1 class="text-2xl font-bold">Welcome back, {{ authService.currentUser()?.name }}! 👋</h1>
              <p class="text-muted text-sm mt-1">Here is a quick overview of your health schedule and appointments.</p>
            </div>
            <a routerLink="/doctors" class="btn btn-primary btn-sm shadow-sm">
              <i class="fa-solid fa-plus me-1"></i> Book New Appointment
            </a>
          </div>

          <!-- Stats Cards Grid -->
          <div class="grid-4 mb-4">
            <div class="card stat-widget">
              <div class="widget-icon bg-primary-light text-primary"><i class="fa-solid fa-calendar-day"></i></div>
              <div>
                <h3 class="stat-value">{{ upcomingAppointments().length }}</h3>
                <span class="stat-title">Upcoming</span>
              </div>
            </div>

            <div class="card stat-widget">
              <div class="widget-icon bg-success-light text-success"><i class="fa-solid fa-circle-check"></i></div>
              <div>
                <h3 class="stat-value">{{ completedAppointments().length }}</h3>
                <span class="stat-title">Completed</span>
              </div>
            </div>

            <div class="card stat-widget">
              <div class="widget-icon bg-danger-light text-danger"><i class="fa-solid fa-circle-xmark"></i></div>
              <div>
                <h3 class="stat-value">{{ cancelledAppointments().length }}</h3>
                <span class="stat-title">Cancelled</span>
              </div>
            </div>

            <div class="card stat-widget">
              <div class="widget-icon bg-amber-light text-warning"><i class="fa-solid fa-star"></i></div>
              <div>
                <h3 class="stat-value">3</h3>
                <span class="stat-title">Favorites</span>
              </div>
            </div>
          </div>

          <!-- Upcoming Appointments List -->
          <div class="card">
            <div class="flex-between align-center mb-3">
              <h3 class="text-lg font-bold">Upcoming Appointments</h3>
              <span class="badge badge-info">{{ upcomingAppointments().length }} scheduled</span>
            </div>

            <div *ngIf="upcomingAppointments().length === 0" class="text-center py-5 text-muted">
              <i class="fa-solid fa-calendar-xmark text-3xl mb-2 text-light"></i>
              <p class="font-medium">No upcoming appointments scheduled.</p>
              <a routerLink="/doctors" class="btn btn-outline btn-sm mt-3">Book your first appointment</a>
            </div>

            <div *ngFor="let apt of upcomingAppointments()" class="apt-card card mb-3">
              <!-- Appointment Header -->
              <div class="apt-header flex-between align-center pb-3 border-b">
                <div class="flex-gap align-center">
                  <img [src]="apt.doctor_image || 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=300'" class="doc-avatar-sm" alt="Doctor" />
                  <div>
                    <h4 class="doc-name">{{ apt.doctor_name || 'Dr. Sarah Jenkins' }}</h4>
                    <span class="text-xs text-primary font-bold block">{{ apt.specialization_name || 'Cardiology' }}</span>
                  </div>
                </div>
                <span class="badge" [class.badge-success]="apt.status === 'confirmed'" [class.badge-warning]="apt.status === 'pending'" [class.badge-danger]="apt.status === 'cancelled'">
                  <i class="fa-solid me-1" [class.fa-circle-check]="apt.status === 'confirmed'" [class.fa-clock]="apt.status === 'pending'"></i>
                  {{ apt.status | uppercase }}
                </span>
              </div>

              <!-- Appointment Body Info Grid -->
              <div class="apt-body grid-3 py-3">
                <div class="apt-info-item">
                  <div class="icon-box bg-primary-light text-primary">
                    <i class="fa-regular fa-calendar-days"></i>
                  </div>
                  <div>
                    <span class="info-label">Date</span>
                    <strong class="info-val">{{ formatDate(apt.appointment_date) }}</strong>
                  </div>
                </div>

                <div class="apt-info-item">
                  <div class="icon-box bg-success-light text-success">
                    <i class="fa-regular fa-clock"></i>
                  </div>
                  <div>
                    <span class="info-label">Time</span>
                    <strong class="info-val">{{ formatTime(apt.appointment_time) }}</strong>
                  </div>
                </div>

                <div class="apt-info-item">
                  <div class="icon-box bg-amber-light text-warning">
                    <i class="fa-solid fa-hospital-user"></i>
                  </div>
                  <div>
                    <span class="info-label">Clinic / Hospital</span>
                    <strong class="info-val">{{ apt.hospital || 'Metro Heart Institute' }}</strong>
                  </div>
                </div>
              </div>

              <!-- Appointment Footer Actions -->
              <div class="apt-footer flex-between align-center pt-3 border-t">
                <div class="fee-badge">
                  <span class="text-xs text-muted">Fee: </span>
                  <strong class="text-sm text-main">\${{ apt.consultation_fee || 120 }}</strong>
                </div>
                <div class="flex-gap">
                  <button (click)="openRescheduleModal(apt)" class="btn btn-outline btn-sm">
                    <i class="fa-solid fa-calendar-pen me-1"></i> Reschedule
                  </button>
                  <button (click)="cancelAppointment(apt.id)" class="btn btn-ghost btn-sm text-danger">
                    <i class="fa-solid fa-xmark me-1"></i> Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- My Appointments Tab -->
        <div *ngIf="activeTab() === 'appointments'" class="card">
          <h2 class="text-xl font-bold mb-3">All Appointments History</h2>
          <table class="data-table">
            <thead>
              <tr>
                <th>Doctor</th>
                <th>Specialization</th>
                <th>Date & Time</th>
                <th>Fee</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let apt of allAppointments()">
                <td>
                  <div class="flex-gap align-center">
                    <img [src]="apt.doctor_image || 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=300'" class="doc-avatar-xs" />
                    <strong>{{ apt.doctor_name || 'Dr. Sarah' }}</strong>
                  </div>
                </td>
                <td>{{ apt.specialization_name || 'General' }}</td>
                <td>{{ formatDate(apt.appointment_date) }} at {{ formatTime(apt.appointment_time) }}</td>
                <td>\${{ apt.consultation_fee }}</td>
                <td>
                  <span class="badge" [class.badge-success]="apt.status === 'confirmed' || apt.status === 'completed'" [class.badge-warning]="apt.status === 'pending'" [class.badge-danger]="apt.status === 'cancelled'">
                    {{ apt.status | uppercase }}
                  </span>
                </td>
                <td>
                  <button (click)="openRescheduleModal(apt)" *ngIf="apt.status === 'pending' || apt.status === 'confirmed'" class="btn btn-outline btn-sm">
                    Reschedule
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </main>
    </div>

    <!-- Reschedule Modal -->
    <div class="modal-overlay" *ngIf="selectedAptToReschedule">
      <div class="modal-content">
        <h3 class="text-lg font-bold mb-1">Reschedule Appointment</h3>
        <p class="text-sm text-muted mb-4">Select a new date and time for your consultation.</p>

        <div class="form-group">
          <label class="form-label">New Date</label>
          <input type="date" [(ngModel)]="newRescheduleDate" class="form-control" />
        </div>

        <div class="form-group">
          <label class="form-label">New Time</label>
          <select [(ngModel)]="newRescheduleTime" class="form-control">
            <option value="10:00 AM">10:00 AM</option>
            <option value="11:30 AM">11:30 AM</option>
            <option value="02:00 PM">02:00 PM</option>
            <option value="04:00 PM">04:00 PM</option>
          </select>
        </div>

        <div class="flex-end gap-2 mt-4 pt-3 border-t">
          <button (click)="selectedAptToReschedule = null" class="btn btn-ghost">Cancel</button>
          <button (click)="submitReschedule()" class="btn btn-primary">Confirm Reschedule</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-wrapper {
      display: grid;
      grid-template-columns: 260px 1fr;
      min-height: calc(100vh - 72px);
    }

    .dashboard-sidebar {
      background: white;
      border-right: 1px solid var(--border-light);
      padding: 1.5rem 1rem;
    }

    .sidebar-header {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding-bottom: 1.25rem;
      border-bottom: 1px solid var(--border-light);
      margin-bottom: 1.25rem;
    }

    .user-avatar-circle {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: var(--primary-light);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .user-name {
      font-size: 0.95rem;
      color: var(--text-main);
    }

    .sidebar-nav {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
    }

    .sidebar-nav button {
      display: flex;
      align-items: center;
      padding: 0.75rem 1rem;
      font-size: 0.9rem;
      font-weight: 600;
      color: var(--text-muted);
      border: none;
      background: transparent;
      border-radius: var(--radius-md);
      cursor: pointer;
      width: 100%;
      text-align: left;
      transition: all 0.2s ease;
    }

    .sidebar-nav button:hover, .sidebar-nav button.active {
      background: var(--primary-light);
      color: var(--primary);
    }

    .dashboard-content {
      padding: 2rem;
      background: var(--bg-main);
    }

    .welcome-banner {
      background: linear-gradient(135deg, #ffffff 0%, #f1f5f9 100%);
      border: 1px solid var(--border-light);
    }

    .stat-widget {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .widget-icon {
      width: 48px;
      height: 48px;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.3rem;
    }

    .stat-value { font-size: 1.5rem; font-weight: 800; }
    .stat-title { font-size: 0.8rem; color: var(--text-muted); }

    /* Appointment Card Custom Styles */
    .apt-card {
      background: white;
      border: 1px solid var(--border-light);
      border-radius: var(--radius-lg);
      padding: 1.25rem;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
      transition: all 0.2s ease;
    }

    .apt-card:hover {
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.07);
      border-color: var(--border-focus);
    }

    .doc-avatar-sm {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      object-fit: cover;
      border: 2px solid var(--primary-light);
    }

    .doc-avatar-xs {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      object-fit: cover;
    }

    .doc-name {
      font-size: 1rem;
      font-weight: 700;
      color: var(--text-main);
      margin: 0;
    }

    .border-b {
      border-bottom: 1px solid var(--border-light);
    }

    .apt-info-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .icon-box {
      width: 40px;
      height: 40px;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.1rem;
      flex-shrink: 0;
    }

    .info-label {
      display: block;
      font-size: 0.75rem;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.03em;
      font-weight: 600;
    }

    .info-val {
      display: block;
      font-size: 0.9rem;
      color: var(--text-main);
    }

    .fee-badge {
      background: var(--bg-main);
      padding: 0.3rem 0.75rem;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border-light);
    }

    /* Data Table */
    .data-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.9rem;
    }

    .data-table th, .data-table td {
      padding: 0.85rem 1rem;
      text-align: left;
      border-bottom: 1px solid var(--border-light);
    }

    .data-table th {
      background: var(--bg-main);
      color: var(--text-muted);
      font-weight: 600;
    }

    .bg-primary-light { background: var(--primary-light); }
    .bg-success-light { background: var(--success-bg); }
    .bg-danger-light { background: var(--danger-bg); }
    .bg-amber-light { background: var(--warning-bg); }

    @media (max-width: 900px) {
      .dashboard-wrapper { grid-template-columns: 1fr; }
      .apt-body { grid-template-columns: 1fr; }
    }
  `]
})
export class PatientDashboardComponent implements OnInit {
  activeTab = signal('overview');

  allAppointments = signal<Appointment[]>([]);
  upcomingAppointments = signal<Appointment[]>([]);
  completedAppointments = signal<Appointment[]>([]);
  cancelledAppointments = signal<Appointment[]>([]);

  selectedAptToReschedule: Appointment | null = null;
  newRescheduleDate = '';
  newRescheduleTime = '10:00 AM';

  constructor(public authService: AuthService, private appointmentService: AppointmentService) {}

  ngOnInit(): void {
    this.loadAppointments();
  }

  loadAppointments(): void {
    this.appointmentService.getAppointments().subscribe(res => {
      if (res.success) {
        this.allAppointments.set(res.appointments);
        this.upcomingAppointments.set(res.appointments.filter(a => a.status === 'confirmed' || a.status === 'pending'));
        this.completedAppointments.set(res.appointments.filter(a => a.status === 'completed'));
        this.cancelledAppointments.set(res.appointments.filter(a => a.status === 'cancelled' || a.status === 'rejected'));
      }
    });
  }

  cancelAppointment(id: number): void {
    if (confirm('Are you sure you want to cancel this appointment?')) {
      this.appointmentService.updateStatus(id, 'cancelled').subscribe(() => {
        this.loadAppointments();
      });
    }
  }

  openRescheduleModal(apt: Appointment): void {
    this.selectedAptToReschedule = apt;
    this.newRescheduleDate = apt.appointment_date ? new Date(apt.appointment_date).toISOString().split('T')[0] : '';
  }

  submitReschedule(): void {
    if (this.selectedAptToReschedule) {
      this.appointmentService.reschedule(this.selectedAptToReschedule.id, this.newRescheduleDate, this.newRescheduleTime).subscribe(() => {
        this.selectedAptToReschedule = null;
        this.loadAppointments();
      });
    }
  }

  formatDate(dateStr: string | Date | undefined): string {
    if (!dateStr) return 'N/A';
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return String(dateStr);
      return date.toLocaleDateString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (e) {
      return String(dateStr);
    }
  }

  formatTime(timeStr: string | undefined): string {
    if (!timeStr) return 'N/A';
    if (timeStr.includes('AM') || timeStr.includes('PM')) return timeStr;
    const parts = timeStr.split(':');
    if (parts.length >= 2) {
      let hours = parseInt(parts[0], 10);
      const minutes = parts[1];
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12 || 12;
      return `${hours}:${minutes} ${ampm}`;
    }
    return timeStr;
  }
}

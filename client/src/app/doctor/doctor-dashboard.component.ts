import { Component, OnInit, ElementRef, ViewChild, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { AppointmentService } from '../core/services/appointment.service';
import { DoctorService } from '../core/services/doctor.service';
import { Appointment } from '../core/models/models';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-doctor-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="dashboard-wrapper">
      <!-- Sidebar -->
      <aside class="dashboard-sidebar">
        <div class="sidebar-header">
          <i class="fa-solid fa-user-doctor text-2xl text-secondary"></i>
          <div>
            <strong>{{ authService.currentUser()?.name || 'Dr. Sarah' }}</strong>
            <span class="block text-xs text-muted">Doctor Portal</span>
          </div>
        </div>

        <nav class="sidebar-nav">
          <button [class.active]="activeTab() === 'overview'" (click)="activeTab.set('overview')">
            <i class="fa-solid fa-chart-line"></i> Dashboard & Analytics
          </button>
          <button [class.active]="activeTab() === 'appointments'" (click)="activeTab.set('appointments')">
            <i class="fa-solid fa-calendar-check"></i> Appointments
          </button>
          <button [class.active]="activeTab() === 'slots'" (click)="activeTab.set('slots')">
            <i class="fa-solid fa-clock"></i> Manage Availability
          </button>
        </nav>
      </aside>

      <!-- Main Content -->
      <main class="dashboard-content">
        <!-- Overview Tab -->
        <div *ngIf="activeTab() === 'overview'">
          <div class="welcome-banner card mb-4 flex-between align-center">
            <div>
              <h1 class="text-2xl font-bold">Medical Practice Overview</h1>
              <p class="text-muted text-sm">Manage patient consultations and track weekly revenue.</p>
            </div>
            <button (click)="activeTab.set('slots')" class="btn btn-secondary btn-sm">
              <i class="fa-solid fa-plus"></i> Generate Slots
            </button>
          </div>

          <!-- Statistics -->
          <div class="grid-4 mb-4">
            <div class="card stat-widget">
              <div class="widget-icon bg-primary-light text-primary"><i class="fa-solid fa-calendar-day"></i></div>
              <div>
                <h3 class="stat-value">8</h3>
                <span class="stat-title">Today's Appointments</span>
              </div>
            </div>

            <div class="card stat-widget">
              <div class="widget-icon bg-success-light text-success"><i class="fa-solid fa-users"></i></div>
              <div>
                <h3 class="stat-value">142</h3>
                <span class="stat-title">Total Patients</span>
              </div>
            </div>

            <div class="card stat-widget">
              <div class="widget-icon bg-amber-light text-warning"><i class="fa-solid fa-hourglass-half"></i></div>
              <div>
                <h3 class="stat-value">{{ pendingCount() }}</h3>
                <span class="stat-title">Pending Approvals</span>
              </div>
            </div>

            <div class="card stat-widget">
              <div class="widget-icon bg-purple-light text-purple"><i class="fa-solid fa-dollar-sign"></i></div>
              <div>
                <h3 class="stat-value">\$14,250</h3>
                <span class="stat-title">Monthly Revenue</span>
              </div>
            </div>
          </div>

          <!-- Chart Visual Container -->
          <div class="card mb-4">
            <h3 class="mb-3">Weekly Consultation Volume</h3>
            <div class="chart-container">
              <canvas #weeklyChartCanvas></canvas>
            </div>
          </div>
        </div>

        <!-- Appointments Management Table Tab -->
        <div *ngIf="activeTab() === 'appointments' || activeTab() === 'overview'" class="card mb-4">
          <div class="flex-between align-center mb-3">
            <h3>Appointment Requests</h3>
            <span class="badge badge-info">{{ appointments().length }} total</span>
          </div>

          <table class="data-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Date & Time</th>
                <th>Symptoms</th>
                <th>Fee</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let apt of appointments()">
                <td>
                  <strong>{{ apt.patient_name || 'Patient John' }}</strong>
                  <span class="block text-xs text-muted">{{ apt.patient_email }}</span>
                </td>
                <td>{{ formatDate(apt.appointment_date) }} at {{ formatTime(apt.appointment_time) }}</td>
                <td class="text-sm">{{ apt.symptoms || 'General Routine' }}</td>
                <td>\${{ apt.consultation_fee }}</td>
                <td>
                  <span class="badge" [class.badge-success]="apt.status === 'confirmed'" [class.badge-warning]="apt.status === 'pending'" [class.badge-danger]="apt.status === 'rejected' || apt.status === 'cancelled'">
                    {{ apt.status }}
                  </span>
                </td>
                <td>
                  <div class="btn-group" *ngIf="apt.status === 'pending'">
                    <button (click)="updateStatus(apt.id, 'confirmed')" class="btn btn-primary btn-sm"><i class="fa-solid fa-check"></i> Accept</button>
                    <button (click)="updateStatus(apt.id, 'rejected')" class="btn btn-ghost btn-sm text-danger"><i class="fa-solid fa-xmark"></i> Reject</button>
                  </div>
                  <button (click)="updateStatus(apt.id, 'completed')" *ngIf="apt.status === 'confirmed'" class="btn btn-secondary btn-sm">
                    <i class="fa-solid fa-circle-check"></i> Complete
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Manage Availability Generator Tab -->
        <div *ngIf="activeTab() === 'slots'" class="card">
          <h2 class="mb-3">Configure Availability & Time Slots Generator</h2>

          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Slot Date</label>
              <input type="date" [(ngModel)]="slotGenDate" class="form-control" />
            </div>

            <div class="form-group">
              <label class="form-label">Slot Duration (Minutes)</label>
              <select [(ngModel)]="slotGenDuration" class="form-control">
                <option [value]="15">15 Minutes</option>
                <option [value]="30">30 Minutes</option>
                <option [value]="45">45 Minutes</option>
              </select>
            </div>
          </div>

          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Start Time</label>
              <input type="time" [(ngModel)]="slotGenStartTime" class="form-control" />
            </div>

            <div class="form-group">
              <label class="form-label">End Time</label>
              <input type="time" [(ngModel)]="slotGenEndTime" class="form-control" />
            </div>
          </div>

          <button (click)="generateSlots()" class="btn btn-primary mt-3">
            <i class="fa-solid fa-wand-magic-sparkles"></i> Generate Available Slots
          </button>
        </div>
      </main>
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

    .sidebar-nav {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
    }

    .sidebar-nav button {
      display: flex;
      align-items: center;
      gap: 0.75rem;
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
    }

    .sidebar-nav button:hover, .sidebar-nav button.active {
      background: var(--secondary-light);
      color: var(--secondary);
    }

    .dashboard-content {
      padding: 2rem;
      background: var(--bg-main);
    }

    .chart-container {
      position: relative;
      height: 280px;
      width: 100%;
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

    .btn-group { display: flex; gap: 0.4rem; }
    .bg-primary-light { background: var(--primary-light); }
    .bg-success-light { background: var(--success-bg); }
    .bg-amber-light { background: var(--warning-bg); }
    .bg-purple-light { background: #f3e8ff; }
    .text-purple { color: #9333ea; }
  `]
})
export class DoctorDashboardComponent implements OnInit {
  @ViewChild('weeklyChartCanvas') weeklyChartCanvas!: ElementRef;
  chart: any;

  activeTab = signal('overview');
  appointments = signal<Appointment[]>([]);
  pendingCount = signal(0);

  slotGenDate = new Date().toISOString().split('T')[0];
  slotGenStartTime = '09:00';
  slotGenEndTime = '17:00';
  slotGenDuration = 30;

  constructor(
    public authService: AuthService,
    private appointmentService: AppointmentService,
    private doctorService: DoctorService
  ) {}

  ngOnInit(): void {
    this.loadAppointments();
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.initChart(), 300);
  }

  loadAppointments(): void {
    this.appointmentService.getAppointments().subscribe(res => {
      if (res.success) {
        this.appointments.set(res.appointments);
        this.pendingCount.set(res.appointments.filter(a => a.status === 'pending').length);
      }
    });
  }

  updateStatus(id: number, status: string): void {
    this.appointmentService.updateStatus(id, status).subscribe(() => {
      this.loadAppointments();
    });
  }

  generateSlots(): void {
    const user = this.authService.currentUser();
    const docId = user?.doctor_id || 1;

    this.doctorService.generateSlots(docId, {
      date: this.slotGenDate,
      startTime: this.slotGenStartTime,
      endTime: this.slotGenEndTime,
      slotDuration: this.slotGenDuration
    }).subscribe(res => {
      alert(`Generated new appointment slots for ${this.slotGenDate}!`);
    });
  }

  initChart(): void {
    if (!this.weeklyChartCanvas) return;
    const ctx = this.weeklyChartCanvas.nativeElement.getContext('2d');
    if (this.chart) this.chart.destroy();

    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
          label: 'Consultation Volume',
          data: [12, 19, 15, 22, 18, 25, 14],
          borderColor: '#14b8a6',
          backgroundColor: 'rgba(20, 184, 166, 0.15)',
          fill: true,
          tension: 0.4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false
      }
    });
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

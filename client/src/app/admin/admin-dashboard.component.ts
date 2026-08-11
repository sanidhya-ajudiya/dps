import { Component, OnInit, ElementRef, ViewChild, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AdminService } from '../core/services/admin.service';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="dashboard-wrapper">
      <!-- Sidebar Navigation -->
      <aside class="dashboard-sidebar">
        <div class="sidebar-header">
          <div class="admin-badge-circle">
            <i class="fa-solid fa-user-shield text-xl text-primary"></i>
          </div>
          <div>
            <strong class="user-name">MediCare Admin</strong>
            <span class="block text-xs text-muted">Platform Governance</span>
          </div>
        </div>

        <nav class="sidebar-nav">
          <button [class.active]="activeTab() === 'overview'" (click)="activeTab.set('overview')">
            <i class="fa-solid fa-chart-pie me-2"></i> Analytics & Stats
          </button>
          <button [class.active]="activeTab() === 'approvals'" (click)="activeTab.set('approvals')">
            <i class="fa-solid fa-user-check me-2"></i> Doctor Approvals
          </button>
          <button [class.active]="activeTab() === 'specs'" (click)="activeTab.set('specs')">
            <i class="fa-solid fa-layer-group me-2"></i> Specializations
          </button>
          <button [class.active]="activeTab() === 'users'" (click)="activeTab.set('users')">
            <i class="fa-solid fa-users-gear me-2"></i> User Governance
          </button>
          <button [class.active]="activeTab() === 'appointments'" (click)="activeTab.set('appointments')">
            <i class="fa-solid fa-calendar-days me-2"></i> All Appointments
          </button>
        </nav>
      </aside>

      <!-- Main Content -->
      <main class="dashboard-content">

        <!-- Tab 1: Analytics Overview -->
        <div *ngIf="activeTab() === 'overview'">
          <div class="welcome-banner card mb-4 flex-between align-center">
            <div>
              <h1 class="text-2xl font-bold">MediCare SaaS Control Center 🛡️</h1>
              <p class="text-muted text-sm mt-1">Platform metrics, user activity, and system governance.</p>
            </div>
            <button (click)="loadAnalytics()" class="btn btn-outline btn-sm">
              <i class="fa-solid fa-rotate me-1"></i> Refresh Stats
            </button>
          </div>

          <div class="grid-4 mb-4" *ngIf="stats()">
            <div class="card stat-widget">
              <div class="widget-icon bg-primary-light text-primary"><i class="fa-solid fa-users"></i></div>
              <div>
                <h3 class="stat-value">{{ stats()?.totalUsers }}</h3>
                <span class="stat-title">Total Users</span>
              </div>
            </div>

            <div class="card stat-widget">
              <div class="widget-icon bg-success-light text-success"><i class="fa-solid fa-user-doctor"></i></div>
              <div>
                <h3 class="stat-value">{{ stats()?.totalDoctors }}</h3>
                <span class="stat-title">Doctors</span>
              </div>
            </div>

            <div class="card stat-widget">
              <div class="widget-icon bg-amber-light text-warning"><i class="fa-solid fa-hospital-user"></i></div>
              <div>
                <h3 class="stat-value">{{ stats()?.totalPatients }}</h3>
                <span class="stat-title">Patients</span>
              </div>
            </div>

            <div class="card stat-widget">
              <div class="widget-icon bg-purple-light text-purple"><i class="fa-solid fa-hand-holding-dollar"></i></div>
              <div>
                <h3 class="stat-value">\${{ stats()?.totalRevenue | number:'1.2-2' }}</h3>
                <span class="stat-title">Platform Volume</span>
              </div>
            </div>
          </div>

          <!-- Growth Analytics Chart -->
          <div class="card mb-4">
            <h3 class="text-lg font-bold mb-3">Monthly Consultation Volume</h3>
            <div class="chart-container">
              <canvas #growthChartCanvas></canvas>
            </div>
          </div>
        </div>

        <!-- Tab 2: Doctor Verification Approvals Center -->
        <div *ngIf="activeTab() === 'approvals' || activeTab() === 'overview'" class="card mb-4">
          <div class="flex-between align-center mb-3">
            <h3 class="text-lg font-bold">Pending Doctor Registrations</h3>
            <span class="badge badge-warning">{{ pendingDoctors().length }} Pending</span>
          </div>

          <table class="data-table">
            <thead>
              <tr>
                <th>Doctor</th>
                <th>Qualification</th>
                <th>License #</th>
                <th>Hospital</th>
                <th>Fee</th>
                <th>Status</th>
                <th>Approval Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let doc of pendingDoctors()">
                <td>
                  <div class="flex-gap align-center">
                    <img [src]="doc.profile_image || 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=300'" class="doc-avatar-xs" />
                    <div>
                      <strong>{{ doc.name }}</strong>
                      <span class="block text-xs text-muted">{{ doc.email }}</span>
                    </div>
                  </div>
                </td>
                <td>{{ doc.qualification }}</td>
                <td><code class="text-xs bg-main p-1 rounded">{{ doc.license_number }}</code></td>
                <td>{{ doc.hospital }}</td>
                <td>\${{ doc.consultation_fee }}</td>
                <td><span class="badge badge-warning">{{ doc.status | uppercase }}</span></td>
                <td>
                  <div class="btn-group">
                    <button (click)="approveDoctor(doc.id, 'approved')" class="btn btn-primary btn-sm">
                      <i class="fa-solid fa-check me-1"></i> Approve
                    </button>
                    <button (click)="approveDoctor(doc.id, 'rejected')" class="btn btn-ghost btn-sm text-danger">
                      <i class="fa-solid fa-xmark me-1"></i> Reject
                    </button>
                  </div>
                </td>
              </tr>
              <tr *ngIf="pendingDoctors().length === 0">
                <td colspan="7" class="text-center text-muted py-4">
                  <i class="fa-solid fa-circle-check text-success text-xl mb-1 block"></i>
                  All doctor registrations are reviewed. No pending approvals.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Tab 3: Specializations Management -->
        <div *ngIf="activeTab() === 'specs'" class="card">
          <h2 class="text-xl font-bold mb-3">Manage Specializations</h2>
          
          <div class="card bg-main mb-4 p-3 border">
            <h4 class="font-bold mb-2 text-sm">Add New Specialization</h4>
            <div class="grid-2">
              <div class="form-group">
                <label class="form-label">Specialization Name *</label>
                <input type="text" [(ngModel)]="newSpecName" placeholder="e.g. Ophthalmology" class="form-control" />
              </div>
              <div class="form-group">
                <label class="form-label">Description</label>
                <input type="text" [(ngModel)]="newSpecDesc" placeholder="Brief summary of domain..." class="form-control" />
              </div>
            </div>
            <button (click)="createSpecialization()" class="btn btn-primary btn-sm mt-1">
              <i class="fa-solid fa-plus me-1"></i> Add Specialization
            </button>
          </div>

          <table class="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Description</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let spec of specializations()">
                <td>#{{ spec.id }}</td>
                <td><strong>{{ spec.name }}</strong></td>
                <td class="text-sm text-muted">{{ spec.description }}</td>
                <td>
                  <button (click)="deleteSpecialization(spec.id)" class="btn btn-ghost btn-sm text-danger">
                    <i class="fa-solid fa-trash-can me-1"></i> Delete
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Tab 4: User Governance -->
        <div *ngIf="activeTab() === 'users'" class="card">
          <div class="flex-between align-center mb-3">
            <h2 class="text-xl font-bold">User Governance & Accounts</h2>
            <span class="badge badge-info">{{ allUsers().length }} Users</span>
          </div>

          <table class="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>User Details</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let user of allUsers()">
                <td>#{{ user.id }}</td>
                <td>
                  <strong>{{ user.name }}</strong>
                  <span class="block text-xs text-muted">{{ user.email }} • {{ user.phone }}</span>
                </td>
                <td>
                  <span class="badge" [class.badge-info]="user.role === 'admin'" [class.badge-success]="user.role === 'doctor'" [class.badge-warning]="user.role === 'patient'">
                    {{ user.role | uppercase }}
                  </span>
                </td>
                <td>
                  <span class="badge" [class.badge-success]="user.status === 'active'" [class.badge-danger]="user.status === 'suspended'">
                    {{ user.status | uppercase }}
                  </span>
                </td>
                <td>
                  <div class="btn-group">
                    <button *ngIf="user.status !== 'active'" (click)="updateUserStatus(user.id, 'active')" class="btn btn-outline btn-sm text-success">
                      Activate
                    </button>
                    <button *ngIf="user.status === 'active'" (click)="updateUserStatus(user.id, 'suspended')" class="btn btn-outline btn-sm text-warning">
                      Suspend
                    </button>
                    <button (click)="deleteUser(user.id)" class="btn btn-ghost btn-sm text-danger">
                      <i class="fa-solid fa-trash-can"></i>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Tab 5: Platform Appointments -->
        <div *ngIf="activeTab() === 'appointments'" class="card">
          <div class="flex-between align-center mb-3">
            <h2 class="text-xl font-bold">Platform Appointments Overview</h2>
            <span class="badge badge-info">{{ allAppointments().length }} Total Bookings</span>
          </div>

          <table class="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Date & Time</th>
                <th>Doctor ID</th>
                <th>Patient ID</th>
                <th>Fee</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let apt of allAppointments()">
                <td>#APT-{{ apt.id }}</td>
                <td>{{ formatDate(apt.appointment_date) }} at {{ formatTime(apt.appointment_time) }}</td>
                <td>Doctor #{{ apt.doctor_id }}</td>
                <td>Patient #{{ apt.patient_id }}</td>
                <td>\${{ apt.consultation_fee }}</td>
                <td>
                  <span class="badge" [class.badge-success]="apt.status === 'confirmed' || apt.status === 'completed'" [class.badge-warning]="apt.status === 'pending'" [class.badge-danger]="apt.status === 'cancelled'">
                    {{ apt.status | uppercase }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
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

    .admin-badge-circle {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: var(--primary-light);
      display: flex;
      align-items: center;
      justify-content: center;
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

    .doc-avatar-xs {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      object-fit: cover;
    }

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

    @media (max-width: 900px) {
      .dashboard-wrapper { grid-template-columns: 1fr; }
    }
  `]
})
export class AdminDashboardComponent implements OnInit {
  @ViewChild('growthChartCanvas') growthChartCanvas!: ElementRef;
  chart: any;

  activeTab = signal('overview');
  stats = signal<any>(null);
  pendingDoctors = signal<any[]>([]);
  allDoctors = signal<any[]>([]);
  allUsers = signal<any[]>([]);
  allAppointments = signal<any[]>([]);
  specializations = signal<any[]>([]);

  newSpecName = '';
  newSpecDesc = '';

  constructor(private adminService: AdminService) {}

  ngOnInit(): void {
    this.loadAnalytics();
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.initChart(), 300);
  }

  loadAnalytics(): void {
    this.adminService.getAnalytics().subscribe({
      next: (res) => {
        if (res.success) {
          this.stats.set(res.stats);
          this.pendingDoctors.set(res.pendingDoctors || []);
          this.allDoctors.set(res.allDoctors || []);
          this.allUsers.set(res.allUsers || []);
          this.allAppointments.set(res.allAppointments || []);
          this.specializations.set(res.specializations || []);
        }
      },
      error: (err) => {
        console.error('Failed to load admin analytics:', err);
      }
    });
  }

  approveDoctor(id: number, status: string): void {
    this.adminService.approveDoctor(id, status).subscribe(() => {
      this.loadAnalytics();
    });
  }

  createSpecialization(): void {
    if (!this.newSpecName.trim()) return;
    this.adminService.createSpecialization({ name: this.newSpecName, description: this.newSpecDesc }).subscribe(() => {
      this.newSpecName = '';
      this.newSpecDesc = '';
      this.loadAnalytics();
    });
  }

  deleteSpecialization(id: number): void {
    if (confirm('Delete this specialization?')) {
      this.adminService.deleteSpecialization(id).subscribe(() => {
        this.loadAnalytics();
      });
    }
  }

  updateUserStatus(userId: number, status: string): void {
    this.adminService.updateUserStatus(userId, status).subscribe(() => {
      this.loadAnalytics();
    });
  }

  deleteUser(userId: number): void {
    if (confirm('Are you sure you want to delete this user?')) {
      this.adminService.deleteUser(userId).subscribe(() => {
        this.loadAnalytics();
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

  initChart(): void {
    if (!this.growthChartCanvas) return;
    const ctx = this.growthChartCanvas.nativeElement.getContext('2d');
    if (this.chart) this.chart.destroy();

    this.chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'],
        datasets: [{
          label: 'Platform Appointments',
          data: [42, 68, 95, 120, 180, 240, 310, 420],
          backgroundColor: '#2563eb',
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false
      }
    });
  }
}

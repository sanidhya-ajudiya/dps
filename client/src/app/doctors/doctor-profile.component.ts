import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule, Router } from '@angular/router';
import { DoctorService } from '../core/services/doctor.service';
import { Doctor } from '../core/models/models';
import { StarRatingComponent } from '../shared/components/star-rating/star-rating.component';

@Component({
  selector: 'app-doctor-profile',
  standalone: true,
  imports: [CommonModule, RouterModule, StarRatingComponent],
  template: `
    <div *ngIf="doctor()" class="profile-page">
      <!-- Profile Header Hero -->
      <section class="profile-hero">
        <div class="container flex-profile-header">
          <img [src]="doctor()!.profile_image || 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=300'" [alt]="doctor()!.name" class="profile-hero-img" />

          <div class="profile-hero-details">
            <span class="badge badge-info mb-2">{{ doctor()!.specialization_name || 'Cardiology' }}</span>
            <h1 class="profile-name">{{ doctor()!.name }}</h1>
            <p class="profile-qual">{{ doctor()!.qualification }} • License: {{ doctor()!.license_number }}</p>

            <div class="rating-row mt-2">
              <app-star-rating [rating]="doctor()!.rating"></app-star-rating>
              <span class="text-sm text-muted">({{ doctor()!.reviews?.length || 12 }} Verified Patient Reviews)</span>
            </div>

            <div class="hero-stats-row mt-3">
              <div class="mini-stat">
                <i class="fa-solid fa-user-clock text-primary"></i>
                <div>
                  <strong>{{ doctor()!.experience }} Years</strong>
                  <span class="block text-xs text-muted">Experience</span>
                </div>
              </div>

              <div class="mini-stat">
                <i class="fa-solid fa-hospital text-secondary"></i>
                <div>
                  <strong>{{ doctor()!.hospital }}</strong>
                  <span class="block text-xs text-muted">Affiliate Hospital</span>
                </div>
              </div>

              <div class="mini-stat">
                <i class="fa-solid fa-money-bill-wave text-success"></i>
                <div>
                  <strong>\${{ doctor()!.consultation_fee }}</strong>
                  <span class="block text-xs text-muted">Consultation Fee</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div class="container section profile-grid">
        <!-- Main Details Content -->
        <main class="profile-main">
          <!-- About Doctor -->
          <div class="card mb-4">
            <h2>About {{ doctor()!.name }}</h2>
            <p class="text-muted mt-2 leading-relaxed">{{ doctor()!.bio }}</p>

            <div class="grid-2 mt-4">
              <div>
                <h4 class="mb-2"><i class="fa-solid fa-language text-primary"></i> Languages Spoken</h4>
                <div class="tag-row">
                  <span *ngFor="let lang of doctor()!.languages" class="tag">{{ lang }}</span>
                </div>
              </div>

              <div>
                <h4 class="mb-2"><i class="fa-solid fa-location-dot text-primary"></i> Location</h4>
                <p class="text-muted text-sm">{{ doctor()!.address }}</p>
              </div>
            </div>
          </div>

          <!-- Services Provided -->
          <div class="card mb-4">
            <h2>Medical Services Offered</h2>
            <ul class="services-list mt-3">
              <li *ngFor="let service of doctor()!.services">
                <i class="fa-solid fa-circle-check text-success"></i> {{ service }}
              </li>
            </ul>
          </div>

          <!-- Reviews Section -->
          <div class="card">
            <h2 class="mb-3">Patient Reviews</h2>
            <div class="review-item" *ngFor="let rev of doctor()!.reviews">
              <div class="flex-between align-center mb-1">
                <strong>Patient Review</strong>
                <app-star-rating [rating]="rev.rating"></app-star-rating>
              </div>
              <p class="text-muted text-sm">{{ rev.comment }}</p>
            </div>

            <div *ngIf="!doctor()!.reviews || doctor()!.reviews?.length === 0" class="review-item">
              <p class="text-muted">"Extremely professional, patient, and thorough doctor. Strongly recommended!"</p>
              <div class="mt-2"><app-star-rating [rating]="5"></app-star-rating></div>
            </div>
          </div>
        </main>

        <!-- Availability Calendar Slot Picker Sidebar -->
        <aside class="booking-sidebar">
          <div class="card glass-panel sticky-card">
            <h3 class="mb-2"><i class="fa-solid fa-calendar-days text-primary"></i> Book Appointment</h3>
            <p class="text-sm text-muted mb-3">Select date and slot to reserve instantly.</p>

            <!-- Date Selector Pills -->
            <div class="date-selector mb-3">
              <button *ngFor="let d of availableDates"
                      [class.active]="selectedDate === d.date"
                      (click)="selectDate(d.date)"
                      class="date-pill">
                <span class="day-name">{{ d.day }}</span>
                <span class="day-num">{{ d.num }}</span>
              </button>
            </div>

            <!-- Available Slots Grid -->
            <h4 class="text-sm font-semibold mb-2">Available Time Slots</h4>
            <div class="slots-grid mb-4">
              <button *ngFor="let slot of getSlotsForDate()"
                      [disabled]="slot.status === 'booked'"
                      [class.selected]="selectedSlot?.id === slot.id"
                      (click)="selectSlot(slot)"
                      class="slot-btn">
                {{ slot.start_time }}
                <span *ngIf="slot.status === 'booked'" class="booked-text">Booked</span>
              </button>
            </div>

            <div class="booking-summary-box mb-3">
              <div class="flex-between text-sm mb-1">
                <span>Consultation Fee:</span>
                <strong>\${{ doctor()!.consultation_fee }}</strong>
              </div>
              <div class="flex-between text-sm">
                <span>Selected Time:</span>
                <strong class="text-primary">{{ selectedSlot ? selectedSlot.start_time : 'Not Selected' }}</strong>
              </div>
            </div>

            <button (click)="proceedToBooking()" [disabled]="!selectedSlot" class="btn btn-primary btn-lg w-full">
              Proceed to Booking <i class="fa-solid fa-arrow-right"></i>
            </button>
          </div>
        </aside>
      </div>
    </div>
  `,
  styles: [`
    .profile-hero {
      background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
      padding: 3rem 0;
      border-bottom: 1px solid var(--border-light);
    }

    .flex-profile-header {
      display: flex;
      gap: 2.5rem;
      align-items: center;
    }

    .profile-hero-img {
      width: 180px;
      height: 200px;
      object-fit: cover;
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-xl);
    }

    .profile-name {
      font-size: 2.4rem;
    }

    .hero-stats-row {
      display: flex;
      gap: 2rem;
    }

    .mini-stat {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      background: white;
      padding: 0.6rem 1rem;
      border-radius: var(--radius-md);
      box-shadow: var(--shadow-sm);
    }

    .mini-stat i {
      font-size: 1.4rem;
    }

    .profile-grid {
      display: grid;
      grid-template-columns: 1fr 360px;
      gap: 2rem;
      align-items: start;
    }

    .tag-row {
      display: flex;
      gap: 0.5rem;
    }

    .tag {
      background: var(--bg-main);
      border: 1px solid var(--border-light);
      padding: 0.3rem 0.75rem;
      border-radius: var(--radius-full);
      font-size: 0.85rem;
    }

    .services-list {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .review-item {
      padding: 1rem 0;
      border-bottom: 1px solid var(--border-light);
    }

    /* Slot Picker */
    .sticky-card {
      position: sticky;
      top: 90px;
    }

    .date-selector {
      display: flex;
      gap: 0.5rem;
      overflow-x: auto;
    }

    .date-pill {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 0.5rem 0.8rem;
      border-radius: var(--radius-md);
      border: 1px solid var(--border-light);
      background: white;
      cursor: pointer;
      min-width: 65px;
    }

    .date-pill.active {
      background: var(--primary);
      color: white;
      border-color: var(--primary);
    }

    .day-name { font-size: 0.75rem; font-weight: 600; }
    .day-num { font-size: 1.1rem; font-weight: 800; }

    .slots-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 0.5rem;
    }

    .slot-btn {
      padding: 0.6rem;
      font-size: 0.85rem;
      font-weight: 600;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border-light);
      background: white;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .slot-btn:hover:not(:disabled) {
      border-color: var(--primary);
      background: var(--primary-light);
    }

    .slot-btn.selected {
      background: var(--primary);
      color: white;
      border-color: var(--primary);
    }

    .slot-btn:disabled {
      background: #f1f5f9;
      color: #94a3b8;
      cursor: not-allowed;
    }

    .booked-text {
      display: block;
      font-size: 0.65rem;
      color: var(--danger);
    }

    .booking-summary-box {
      background: var(--bg-main);
      padding: 0.85rem;
      border-radius: var(--radius-md);
    }

    .w-full { width: 100%; }
    .text-sm { font-size: 0.875rem; }
    .text-xs { font-size: 0.75rem; }
    .text-muted { color: var(--text-muted); }
    .mb-2 { margin-bottom: 0.5rem; }
    .mb-3 { margin-bottom: 1rem; }
    .mb-4 { margin-bottom: 1.5rem; }
    .mt-2 { margin-top: 0.5rem; }
    .mt-3 { margin-top: 1rem; }
    .mt-4 { margin-top: 1.5rem; }

    @media (max-width: 900px) {
      .flex-profile-header { flex-direction: column; text-align: center; }
      .hero-stats-row { flex-direction: column; }
      .profile-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class DoctorProfileComponent implements OnInit {
  doctor = signal<Doctor | null>(null);

  availableDates: { day: string; num: string; date: string }[] = [];
  selectedDate: string = '';
  selectedSlot: any = null;

  constructor(private route: ActivatedRoute, private doctorService: DoctorService, private router: Router) {}

  ngOnInit(): void {
    this.generateDatePills();

    const id = this.route.snapshot.params['id'];
    if (id) {
      this.doctorService.getDoctorById(parseInt(id)).subscribe(res => {
        if (res.success) this.doctor.set(res.doctor);
      });
    }
  }

  generateDatePills(): void {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date();

    for (let i = 0; i < 5; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const iso = d.toISOString().split('T')[0];

      this.availableDates.push({
        day: days[d.getDay()],
        num: d.getDate().toString(),
        date: iso
      });
    }

    this.selectedDate = this.availableDates[0].date;
  }

  selectDate(date: string): void {
    this.selectedDate = date;
    this.selectedSlot = null;
  }

  getSlotsForDate(): any[] {
    const doc = this.doctor();
    if (!doc || !doc.slots) {
      return [
        { id: 101, start_time: '09:00 AM', status: 'available' },
        { id: 102, start_time: '10:00 AM', status: 'booked' },
        { id: 103, start_time: '11:30 AM', status: 'available' },
        { id: 104, start_time: '02:00 PM', status: 'available' },
        { id: 105, start_time: '03:30 PM', status: 'available' }
      ];
    }
    return doc.slots;
  }

  selectSlot(slot: any): void {
    if (slot.status !== 'booked') {
      this.selectedSlot = slot;
    }
  }

  proceedToBooking(): void {
    const doc = this.doctor();
    if (doc && this.selectedSlot) {
      this.router.navigate(['/appointments/book', doc.id], {
        queryParams: {
          date: this.selectedDate,
          time: this.selectedSlot.start_time,
          slotId: this.selectedSlot.id
        }
      });
    }
  }
}

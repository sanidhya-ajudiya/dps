import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { DoctorService } from '../core/services/doctor.service';
import { Doctor, Specialization } from '../core/models/models';
import { StarRatingComponent } from '../shared/components/star-rating/star-rating.component';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, StarRatingComponent],
  template: `
    <!-- Hero Section -->
    <section class="hero-section">
      <div class="container hero-container">
        <div class="hero-content">
          <div class="hero-badge">
            <i class="fa-solid fa-shield-halved"></i> Verified Healthcare Platform
          </div>
          <h1 class="hero-title">
            Your Health, <span class="text-gradient">Our Priority</span>
          </h1>
          <p class="hero-subtitle">
            Book appointments with top-rated doctors, get instant digital consultations, and take control of your family's healthcare today.
          </p>

          <!-- Glassmorphism Search Bar -->
          <div class="search-box glass-panel">
            <div class="search-input-group">
              <i class="fa-solid fa-magnifying-glass input-icon"></i>
              <input type="text" [(ngModel)]="searchQuery" placeholder="Doctor name or condition..." class="search-input" />
            </div>

            <div class="search-divider"></div>

            <div class="search-input-group">
              <i class="fa-solid fa-user-doctor input-icon"></i>
              <select [(ngModel)]="selectedSpec" class="search-select">
                <option value="">All Specializations</option>
                <option *ngFor="let spec of specializations()" [value]="spec.id">{{ spec.name }}</option>
              </select>
            </div>

            <div class="search-divider"></div>

            <div class="search-input-group">
              <i class="fa-solid fa-location-dot input-icon"></i>
              <input type="text" [(ngModel)]="locationQuery" placeholder="City or hospital..." class="search-input" />
            </div>

            <button (click)="onSearch()" class="btn btn-primary btn-lg search-btn">
              <i class="fa-solid fa-calendar-check"></i> Find Doctor
            </button>
          </div>

          <!-- Feature Tags -->
          <div class="hero-tags">
            <span><i class="fa-solid fa-circle-check"></i> 500+ Verified Doctors</span>
            <span><i class="fa-solid fa-circle-check"></i> Instant Booking</span>
            <span><i class="fa-solid fa-circle-check"></i> 24/7 Care</span>
          </div>
        </div>

        <div class="hero-visual">
          <div class="visual-card-wrapper">
            <img src="https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=800" alt="Doctor Hero" class="hero-img" />
            <!-- Floating Badge 1 -->
            <div class="floating-badge badge-top glass-panel">
              <div class="badge-icon"><i class="fa-solid fa-user-doctor"></i></div>
              <div>
                <strong class="block">Top Specialists</strong>
                <span class="text-xs text-muted">98% Satisfaction</span>
              </div>
            </div>

            <!-- Floating Badge 2 -->
            <div class="floating-badge badge-bottom glass-panel">
              <div class="badge-icon icon-teal"><i class="fa-solid fa-clock-rotate-left"></i></div>
              <div>
                <strong class="block">Fast Appointments</strong>
                <span class="text-xs text-muted">No waiting queues</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Animated Statistics Section -->
    <section class="stats-section">
      <div class="container grid-4">
        <div class="stat-card card">
          <div class="stat-icon"><i class="fa-solid fa-users"></i></div>
          <div class="stat-info">
            <h3 class="stat-count">10,000+</h3>
            <p class="stat-label">Happy Patients</p>
          </div>
        </div>

        <div class="stat-card card">
          <div class="stat-icon icon-teal"><i class="fa-solid fa-user-nurse"></i></div>
          <div class="stat-info">
            <h3 class="stat-count">500+</h3>
            <p class="stat-label">Expert Doctors</p>
          </div>
        </div>

        <div class="stat-card card">
          <div class="stat-icon icon-purple"><i class="fa-solid fa-stethoscope"></i></div>
          <div class="stat-info">
            <h3 class="stat-count">50+</h3>
            <p class="stat-label">Specializations</p>
          </div>
        </div>

        <div class="stat-card card">
          <div class="stat-icon icon-amber"><i class="fa-solid fa-calendar-days"></i></div>
          <div class="stat-info">
            <h3 class="stat-count">25,000+</h3>
            <p class="stat-label">Appointments Booked</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Specializations Section -->
    <section class="section bg-white" id="specializations">
      <div class="container">
        <div class="section-header text-center">
          <span class="section-badge">Medical Expertise</span>
          <h2 class="section-title">Explore Top Specializations</h2>
          <p class="section-subtitle">Find dedicated specialists for every health need with full profile transparency.</p>
        </div>

        <div class="grid-3 mt-4">
          <div *ngFor="let spec of specializations()" class="spec-card card card-hover">
            <div class="spec-img-wrapper">
              <img [src]="spec.image || 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=400'" [alt]="spec.name" />
            </div>
            <div class="spec-content">
              <h3>{{ spec.name }}</h3>
              <p>{{ spec.description }}</p>
              <a [routerLink]="['/doctors']" [queryParams]="{specialization: spec.id}" class="spec-link">
                View Doctors <i class="fa-solid fa-arrow-right"></i>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- How It Works Section -->
    <section class="section" id="how-it-works">
      <div class="container">
        <div class="section-header text-center">
          <span class="section-badge">Seamless Process</span>
          <h2 class="section-title">How MediCare Works</h2>
          <p class="section-subtitle">Book your consultation in 4 effortless steps</p>
        </div>

        <div class="grid-4 mt-4">
          <div class="step-card card text-center">
            <div class="step-number">01</div>
            <div class="step-icon"><i class="fa-solid fa-magnifying-glass"></i></div>
            <h4>Search Doctor</h4>
            <p>Filter by specialization, location, ratings, or consultation fees.</p>
          </div>

          <div class="step-card card text-center">
            <div class="step-number">02</div>
            <div class="step-icon"><i class="fa-solid fa-user-doctor"></i></div>
            <h4>View Profile</h4>
            <p>Review qualifications, hospital affiliations, patient reviews, and availability.</p>
          </div>

          <div class="step-card card text-center">
            <div class="step-number">03</div>
            <div class="step-icon"><i class="fa-solid fa-calendar-check"></i></div>
            <h4>Book Slot</h4>
            <p>Pick a date and convenient time slot in real-time.</p>
          </div>

          <div class="step-card card text-center">
            <div class="step-number">04</div>
            <div class="step-icon"><i class="fa-solid fa-notes-medical"></i></div>
            <h4>Get Consultation</h4>
            <p>Receive digital confirmation, instant reminders, and care instructions.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Featured Top Rated Doctors Showcase -->
    <section class="section bg-white">
      <div class="container">
        <div class="flex-between align-center mb-4">
          <div>
            <span class="section-badge">Trusted Experts</span>
            <h2 class="section-title">Featured Doctors</h2>
          </div>
          <a routerLink="/doctors" class="btn btn-outline">
            View All Doctors <i class="fa-solid fa-arrow-right"></i>
          </a>
        </div>

        <div class="grid-4">
          <div *ngFor="let doc of featuredDoctors()" class="doc-card card card-hover">
            <div class="doc-card-header">
              <img [src]="doc.profile_image || 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=300'" [alt]="doc.name" class="doc-avatar" />
              <span class="available-badge">
                <span class="pulse-dot"></span> Available Today
              </span>
            </div>
            <div class="doc-card-body">
              <span class="doc-spec">{{ doc.specialization_name }}</span>
              <h3 class="doc-name">{{ doc.name }}</h3>
              <p class="doc-qual">{{ doc.qualification }} • {{ doc.experience }} yrs exp</p>
              <div class="doc-rating">
                <app-star-rating [rating]="doc.rating"></app-star-rating>
              </div>
              <p class="doc-hospital"><i class="fa-solid fa-hospital"></i> {{ doc.hospital }}</p>
              <div class="doc-footer flex-between align-center mt-3">
                <span class="doc-fee">\${{ doc.consultation_fee }}</span>
                <a [routerLink]="['/appointments/book', doc.id]" class="btn btn-primary btn-sm">
                  Book Now
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .hero-section {
      padding: 4rem 0 6rem 0;
      background: linear-gradient(180deg, #eff6ff 0%, #f8fafc 100%);
      position: relative;
    }

    .hero-container {
      display: grid;
      grid-template-columns: 1.2fr 0.8fr;
      gap: 3rem;
      align-items: center;
    }

    .hero-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.4rem 1rem;
      background: var(--primary-light);
      color: var(--primary);
      font-weight: 700;
      font-size: 0.85rem;
      border-radius: var(--radius-full);
      margin-bottom: 1.25rem;
    }

    .hero-title {
      font-size: 3.2rem;
      font-weight: 800;
      margin-bottom: 1rem;
      letter-spacing: -0.02em;
    }

    .text-gradient {
      background: linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .hero-subtitle {
      font-size: 1.15rem;
      color: var(--text-muted);
      margin-bottom: 2rem;
      max-width: 600px;
    }

    /* Glassmorphism Search Bar */
    .search-box {
      display: flex;
      align-items: center;
      padding: 0.6rem;
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-xl);
      gap: 0.5rem;
      margin-bottom: 1.5rem;
      background: rgba(255, 255, 255, 0.9);
    }

    .search-input-group {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      flex: 1;
      padding: 0 0.75rem;
    }

    .input-icon {
      color: var(--primary);
      font-size: 1rem;
    }

    .search-input, .search-select {
      width: 100%;
      border: none;
      background: transparent;
      outline: none;
      font-size: 0.95rem;
      font-family: var(--font-body);
      color: var(--text-main);
    }

    .search-divider {
      width: 1px;
      height: 30px;
      background: var(--border-light);
    }

    .search-btn {
      white-space: nowrap;
    }

    .hero-tags {
      display: flex;
      gap: 1.5rem;
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--text-muted);
    }

    .hero-tags i {
      color: var(--success);
    }

    /* Visual Illustration Area */
    .visual-card-wrapper {
      position: relative;
    }

    .hero-img {
      width: 100%;
      height: 480px;
      object-fit: cover;
      border-radius: 24px;
      box-shadow: var(--shadow-xl);
    }

    .floating-badge {
      position: absolute;
      padding: 0.85rem 1.25rem;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      gap: 0.8rem;
      box-shadow: var(--shadow-xl);
    }

    .badge-top {
      top: 20px;
      left: -30px;
    }

    .badge-bottom {
      bottom: 20px;
      right: -20px;
    }

    .badge-icon {
      width: 42px;
      height: 42px;
      border-radius: 12px;
      background: var(--primary-light);
      color: var(--primary);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.2rem;
    }

    .icon-teal {
      background: var(--secondary-light) !important;
      color: var(--secondary) !important;
    }

    .icon-purple {
      background: #f3e8ff !important;
      color: #9333ea !important;
    }

    .icon-amber {
      background: #fef3c7 !important;
      color: #d97706 !important;
    }

    /* Stats Section */
    .stats-section {
      margin-top: -3rem;
      position: relative;
      z-index: 10;
    }

    .stat-card {
      display: flex;
      align-items: center;
      gap: 1.25rem;
    }

    .stat-icon {
      width: 54px;
      height: 54px;
      border-radius: var(--radius-md);
      background: var(--primary-light);
      color: var(--primary);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
    }

    .stat-count {
      font-size: 1.6rem;
      font-weight: 800;
    }

    .stat-label {
      font-size: 0.85rem;
      color: var(--text-muted);
    }

    /* Section Styling */
    .bg-white { background: white; }

    .section-header {
      max-width: 600px;
      margin: 0 auto 3rem auto;
    }

    .section-badge {
      font-size: 0.8rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--primary);
    }

    .section-title {
      font-size: 2.2rem;
      margin: 0.4rem 0;
    }

    .section-subtitle {
      color: var(--text-muted);
      font-size: 1.05rem;
    }

    /* Spec Card */
    .spec-card {
      padding: 0;
      overflow: hidden;
    }

    .spec-img-wrapper {
      height: 180px;
      overflow: hidden;
    }

    .spec-img-wrapper img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.4s ease;
    }

    .spec-card:hover .spec-img-wrapper img {
      transform: scale(1.08);
    }

    .spec-content {
      padding: 1.5rem;
    }

    .spec-content h3 {
      font-size: 1.25rem;
      margin-bottom: 0.5rem;
    }

    .spec-content p {
      font-size: 0.9rem;
      color: var(--text-muted);
      margin-bottom: 1rem;
    }

    .spec-link {
      font-weight: 700;
      font-size: 0.9rem;
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
    }

    /* Step Card */
    .step-card {
      position: relative;
      padding: 2rem 1.5rem;
    }

    .step-number {
      position: absolute;
      top: 1rem;
      right: 1.25rem;
      font-size: 1.8rem;
      font-weight: 900;
      color: #e2e8f0;
    }

    .step-icon {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: var(--primary-light);
      color: var(--primary);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.4rem;
      margin: 0 auto 1.25rem auto;
    }

    /* Doctor Card */
    .doc-card {
      padding: 1.25rem;
    }

    .doc-card-header {
      position: relative;
      margin-bottom: 1rem;
    }

    .doc-avatar {
      width: 100%;
      height: 200px;
      object-fit: cover;
      border-radius: var(--radius-md);
    }

    .available-badge {
      position: absolute;
      bottom: 10px;
      left: 10px;
      background: rgba(255, 255, 255, 0.9);
      padding: 0.25rem 0.6rem;
      border-radius: var(--radius-full);
      font-size: 0.75rem;
      font-weight: 700;
      color: var(--success);
      display: flex;
      align-items: center;
      gap: 0.35rem;
    }

    .pulse-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--success);
    }

    .doc-spec {
      font-size: 0.75rem;
      font-weight: 700;
      text-transform: uppercase;
      color: var(--primary);
      letter-spacing: 0.04em;
    }

    .doc-name {
      font-size: 1.1rem;
      margin: 0.2rem 0;
    }

    .doc-qual {
      font-size: 0.85rem;
      color: var(--text-muted);
      margin-bottom: 0.5rem;
    }

    .doc-hospital {
      font-size: 0.85rem;
      color: var(--text-muted);
      margin-top: 0.5rem;
    }

    .doc-fee {
      font-size: 1.2rem;
      font-weight: 800;
      color: var(--text-main);
    }

    .flex-between {
      display: flex;
      justify-content: space-between;
    }

    .align-center {
      align-items: center;
    }

    .mt-4 { margin-top: 2rem; }
    .mb-4 { margin-bottom: 2rem; }

    @media (max-width: 900px) {
      .hero-container { grid-template-columns: 1fr; }
      .hero-title { font-size: 2.4rem; }
      .search-box { flex-direction: column; align-items: stretch; }
      .search-divider { width: 100%; height: 1px; }
    }
  `]
})
export class LandingComponent implements OnInit {
  searchQuery = '';
  selectedSpec = '';
  locationQuery = '';

  specializations = signal<Specialization[]>([]);
  featuredDoctors = signal<Doctor[]>([]);

  constructor(private doctorService: DoctorService, private router: Router) {}

  ngOnInit(): void {
    this.doctorService.getSpecializations().subscribe(res => {
      if (res.success) this.specializations.set(res.specializations);
    });

    this.doctorService.getDoctors().subscribe(res => {
      if (res.success) this.featuredDoctors.set(res.doctors.slice(0, 4));
    });
  }

  onSearch(): void {
    this.router.navigate(['/doctors'], {
      queryParams: {
        search: this.searchQuery,
        specialization: this.selectedSpec,
        location: this.locationQuery
      }
    });
  }
}

import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { DoctorService } from '../core/services/doctor.service';
import { Doctor, Specialization } from '../core/models/models';
import { StarRatingComponent } from '../shared/components/star-rating/star-rating.component';

@Component({
  selector: 'app-doctor-search',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, StarRatingComponent],
  template: `
    <div class="search-page-header">
      <div class="container">
        <h1 class="page-title">Find & Book Top Doctors</h1>
        <p class="page-subtitle">Search by specialization, rating, experience, or consultation fee.</p>

        <!-- Top Search Field -->
        <div class="top-search-bar card">
          <i class="fa-solid fa-magnifying-glass"></i>
          <input type="text" [(ngModel)]="searchQuery" (input)="applyFilters()" placeholder="Search doctor name, hospital, or city..." class="top-search-input" />
          <button (click)="applyFilters()" class="btn btn-primary btn-sm">Search</button>
        </div>
      </div>
    </div>

    <div class="container search-layout section">
      <!-- Sidebar Filters -->
      <aside class="sidebar-filters card">
        <div class="flex-between align-center mb-3">
          <h3><i class="fa-solid fa-filter"></i> Filters</h3>
          <button (click)="resetFilters()" class="reset-btn">Reset</button>
        </div>

        <!-- Specialization Filter -->
        <div class="form-group">
          <label class="form-label">Specialization</label>
          <select [(ngModel)]="selectedSpec" (change)="applyFilters()" class="form-control">
            <option value="all">All Specializations</option>
            <option *ngFor="let spec of specializations()" [value]="spec.id">{{ spec.name }}</option>
          </select>
        </div>

        <!-- Consultation Fee Slider -->
        <div class="form-group">
          <div class="flex-between align-center">
            <label class="form-label">Max Consultation Fee</label>
            <strong class="text-primary">\${{ maxFee }}</strong>
          </div>
          <input type="range" min="30" max="300" step="10" [(ngModel)]="maxFee" (input)="applyFilters()" class="range-slider" />
        </div>

        <!-- Rating Filter -->
        <div class="form-group">
          <label class="form-label">Minimum Rating</label>
          <div class="radio-group">
            <label class="radio-label">
              <input type="radio" name="minRating" value="0" [(ngModel)]="minRating" (change)="applyFilters()" /> All Ratings
            </label>
            <label class="radio-label">
              <input type="radio" name="minRating" value="4.5" [(ngModel)]="minRating" (change)="applyFilters()" /> 4.5+ ★ Stars
            </label>
            <label class="radio-label">
              <input type="radio" name="minRating" value="4.8" [(ngModel)]="minRating" (change)="applyFilters()" /> 4.8+ ★ Top Rated
            </label>
          </div>
        </div>

        <!-- Minimum Experience -->
        <div class="form-group">
          <label class="form-label">Minimum Experience</label>
          <select [(ngModel)]="minExperience" (change)="applyFilters()" class="form-control">
            <option value="0">Any Experience</option>
            <option value="5">5+ Years</option>
            <option value="10">10+ Years</option>
            <option value="15">15+ Years</option>
          </select>
        </div>
      </aside>

      <!-- Results Grid -->
      <main class="results-area">
        <div class="results-header flex-between align-center mb-3">
          <p class="results-count">Showing <strong>{{ filteredDoctors().length }}</strong> doctors available</p>
        </div>

        <div *ngIf="loading()" class="text-center py-5">
          <i class="fa-solid fa-circle-notch fa-spin text-2xl text-primary"></i>
          <p class="mt-2 text-muted">Loading doctor database...</p>
        </div>

        <div *ngIf="!loading() && filteredDoctors().length === 0" class="no-results card text-center py-5">
          <i class="fa-solid fa-user-doctor-hair text-4xl text-muted mb-2"></i>
          <h3>No Doctors Match Your Filters</h3>
          <p class="text-muted">Try resetting your search query or adjusting your filters.</p>
          <button (click)="resetFilters()" class="btn btn-outline btn-sm mt-3">Reset All Filters</button>
        </div>

        <div class="grid-2" *ngIf="!loading()">
          <div *ngFor="let doc of filteredDoctors()" class="doctor-card card card-hover">
            <div class="doctor-card-content">
              <img [src]="doc.profile_image || 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=300'" [alt]="doc.name" class="doctor-img" />

              <div class="doctor-details">
                <div class="flex-between align-center mb-1">
                  <span class="badge badge-info">{{ doc.specialization_name || 'General Medicine' }}</span>
                  <span class="badge badge-success"><i class="fa-solid fa-check text-xs"></i> Verified</span>
                </div>
                <h3 class="doctor-title">{{ doc.name }}</h3>
                <p class="doctor-sub">{{ doc.qualification }} • {{ doc.experience }} years experience</p>
                <div class="doctor-rating">
                  <app-star-rating [rating]="doc.rating"></app-star-rating>
                </div>
                <p class="doctor-clinic"><i class="fa-solid fa-hospital text-muted"></i> {{ doc.hospital }}</p>
                <p class="doctor-location"><i class="fa-solid fa-location-dot text-muted"></i> {{ doc.address }}</p>

                <div class="doctor-action-bar">
                  <div class="fee-info">
                    <span class="text-xs text-muted block">Consultation Fee</span>
                    <strong class="fee-amount">\${{ doc.consultation_fee }}</strong>
                  </div>
                  <div class="btn-group">
                    <a [routerLink]="['/doctors', doc.id]" class="btn btn-outline btn-sm">Profile</a>
                    <a [routerLink]="['/appointments/book', doc.id]" class="btn btn-primary btn-sm">Book</a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  `,
  styles: [`
    .search-page-header {
      background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
      color: white;
      padding: 3rem 0;
    }

    .page-title {
      font-size: 2.2rem;
      color: white;
    }

    .page-subtitle {
      color: #94a3b8;
      margin-bottom: 1.5rem;
    }

    .top-search-bar {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 0.75rem 1.25rem;
      background: white;
      color: var(--text-main);
    }

    .top-search-bar i {
      color: var(--primary);
      font-size: 1.2rem;
    }

    .top-search-input {
      flex: 1;
      border: none;
      outline: none;
      font-size: 1rem;
      font-family: var(--font-body);
    }

    .search-layout {
      display: grid;
      grid-template-columns: 280px 1fr;
      gap: 2rem;
      align-items: start;
    }

    .sidebar-filters h3 {
      font-size: 1.1rem;
    }

    .reset-btn {
      background: transparent;
      border: none;
      color: var(--primary);
      font-size: 0.85rem;
      font-weight: 600;
      cursor: pointer;
    }

    .range-slider {
      width: 100%;
      accent-color: var(--primary);
    }

    .radio-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      font-size: 0.9rem;
    }

    .radio-label {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      cursor: pointer;
    }

    /* Doctor Card Layout */
    .doctor-card-content {
      display: flex;
      gap: 1.25rem;
    }

    .doctor-img {
      width: 120px;
      height: 140px;
      object-fit: cover;
      border-radius: var(--radius-md);
    }

    .doctor-details {
      flex: 1;
      display: flex;
      flex-direction: column;
    }

    .doctor-title {
      font-size: 1.15rem;
      margin-bottom: 0.2rem;
    }

    .doctor-sub {
      font-size: 0.85rem;
      color: var(--text-muted);
      margin-bottom: 0.4rem;
    }

    .doctor-clinic, .doctor-location {
      font-size: 0.85rem;
      color: var(--text-muted);
      margin-top: 0.2rem;
    }

    .doctor-action-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: auto;
      padding-top: 1rem;
      border-top: 1px solid var(--border-light);
    }

    .fee-amount {
      font-size: 1.3rem;
      color: var(--primary);
    }

    .btn-group {
      display: flex;
      gap: 0.5rem;
    }

    .text-primary { color: var(--primary); }
    .text-center { text-align: center; }
    .py-5 { padding-top: 3rem; padding-bottom: 3rem; }
    .mb-3 { margin-bottom: 1rem; }
    .mb-1 { margin-bottom: 0.25rem; }
    .mt-3 { margin-top: 1rem; }

    @media (max-width: 900px) {
      .search-layout { grid-template-columns: 1fr; }
      .doctor-card-content { flex-direction: column; }
      .doctor-img { width: 100%; height: 200px; }
    }
  `]
})
export class DoctorSearchComponent implements OnInit {
  searchQuery = '';
  selectedSpec = 'all';
  maxFee = 300;
  minRating = '0';
  minExperience = '0';

  loading = signal(true);
  specializations = signal<Specialization[]>([]);
  allDoctors = signal<Doctor[]>([]);
  filteredDoctors = signal<Doctor[]>([]);

  constructor(private doctorService: DoctorService, private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      if (params['search']) this.searchQuery = params['search'];
      if (params['specialization']) this.selectedSpec = params['specialization'];

      this.loadData();
    });
  }

  loadData(): void {
    this.loading.set(true);
    this.doctorService.getSpecializations().subscribe(res => {
      if (res.success) this.specializations.set(res.specializations);
    });

    this.doctorService.getDoctors().subscribe(res => {
      if (res.success) {
        this.allDoctors.set(res.doctors);
        this.applyFilters();
      }
      this.loading.set(false);
    });
  }

  applyFilters(): void {
    let result = this.allDoctors();

    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      result = result.filter(d =>
        (d.name && d.name.toLowerCase().includes(q)) ||
        (d.hospital && d.hospital.toLowerCase().includes(q)) ||
        (d.specialization_name && d.specialization_name.toLowerCase().includes(q)) ||
        (d.address && d.address.toLowerCase().includes(q))
      );
    }

    if (this.selectedSpec !== 'all') {
      result = result.filter(d => d.specialization_id === parseInt(this.selectedSpec));
    }

    if (this.maxFee) {
      result = result.filter(d => d.consultation_fee <= this.maxFee);
    }

    if (parseFloat(this.minRating) > 0) {
      result = result.filter(d => d.rating >= parseFloat(this.minRating));
    }

    if (parseInt(this.minExperience) > 0) {
      result = result.filter(d => d.experience >= parseInt(this.minExperience));
    }

    this.filteredDoctors.set(result);
  }

  resetFilters(): void {
    this.searchQuery = '';
    this.selectedSpec = 'all';
    this.maxFee = 300;
    this.minRating = '0';
    this.minExperience = '0';
    this.applyFilters();
  }
}

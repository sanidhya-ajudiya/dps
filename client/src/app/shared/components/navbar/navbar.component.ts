import { Component, HostListener, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <header class="navbar-header" [class.scrolled]="isScrolled()">
      <div class="container navbar-container">
        <!-- Logo -->
        <a routerLink="/" class="brand-logo">
          <div class="logo-icon">
            <i class="fa-solid fa-heart-pulse"></i>
          </div>
          <span class="brand-name">Medi<span class="brand-accent">Care</span></span>
        </a>

        <!-- Desktop Navigation Links -->
        <nav class="nav-links">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">Home</a>
          <a routerLink="/doctors" routerLinkActive="active">Find Doctors</a>
          <a routerLink="/#specializations">Specializations</a>
          <a routerLink="/#how-it-works">How It Works</a>
          <a routerLink="/#about">About Us</a>
        </nav>

        <!-- User Actions -->
        <div class="nav-actions">
          <ng-container *ngIf="!authService.currentUser()">
            <a routerLink="/auth/login" class="btn btn-ghost btn-sm">Login</a>
            <a routerLink="/doctors" class="btn btn-primary btn-sm">Book Appointment</a>
          </ng-container>

          <ng-container *ngIf="authService.currentUser() as user">
            <div class="user-dropdown">
              <button class="user-pill" (click)="toggleDropdown()">
                <img [src]="user.profile_image || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'" [alt]="user.name" class="avatar" />
                <span class="user-name">{{ user.name }}</span>
                <span class="badge badge-info">{{ user.role }}</span>
                <i class="fa-solid fa-chevron-down text-xs"></i>
              </button>

              <div class="dropdown-menu" *ngIf="dropdownOpen()">
                <a [routerLink]="getDashboardRoute()" (click)="dropdownOpen.set(false)">
                  <i class="fa-solid fa-table-columns"></i> Dashboard
                </a>
                <a routerLink="/patient/profile" *ngIf="user.role === 'patient'" (click)="dropdownOpen.set(false)">
                  <i class="fa-solid fa-user-gear"></i> My Profile
                </a>
                <button (click)="logout()" class="logout-btn">
                  <i class="fa-solid fa-right-from-bracket"></i> Logout
                </button>
              </div>
            </div>
          </ng-container>

          <!-- Mobile Hamburger Toggle -->
          <button class="mobile-toggle" (click)="toggleMobileMenu()" aria-label="Toggle Navigation">
            <i class="fa-solid" [class.fa-bars]="!mobileMenuOpen()" [class.fa-xmark]="mobileMenuOpen()"></i>
          </button>
        </div>
      </div>

      <!-- Mobile Dropdown Menu -->
      <div class="mobile-menu" *ngIf="mobileMenuOpen()">
        <a routerLink="/" (click)="mobileMenuOpen.set(false)">Home</a>
        <a routerLink="/doctors" (click)="mobileMenuOpen.set(false)">Find Doctors</a>
        <a routerLink="/#specializations" (click)="mobileMenuOpen.set(false)">Specializations</a>
        <a routerLink="/#how-it-works" (click)="mobileMenuOpen.set(false)">How It Works</a>
        <ng-container *ngIf="!authService.currentUser()">
          <a routerLink="/auth/login" (click)="mobileMenuOpen.set(false)">Login</a>
          <a routerLink="/auth/register" (click)="mobileMenuOpen.set(false)">Register</a>
        </ng-container>
        <ng-container *ngIf="authService.currentUser()">
          <a [routerLink]="getDashboardRoute()" (click)="mobileMenuOpen.set(false)">Dashboard</a>
          <button (click)="logout()" class="mobile-logout">Logout</button>
        </ng-container>
      </div>
    </header>
  `,
  styles: [`
    .navbar-header {
      position: sticky;
      top: 0;
      left: 0;
      width: 100%;
      z-index: 999;
      background: rgba(255, 255, 255, 0.9);
      backdrop-filter: blur(10px);
      border-bottom: 1px solid var(--border-light);
      transition: all 0.3s ease;
    }

    .navbar-header.scrolled {
      box-shadow: var(--shadow-md);
      background: rgba(255, 255, 255, 0.95);
    }

    .navbar-container {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 72px;
    }

    .brand-logo {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      font-size: 1.4rem;
      font-weight: 800;
      color: var(--text-main);
    }

    .logo-icon {
      width: 38px;
      height: 38px;
      border-radius: 10px;
      background: linear-gradient(135deg, var(--primary), var(--secondary));
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.1rem;
      box-shadow: 0 4px 10px var(--primary-glow);
    }

    .brand-accent {
      color: var(--primary);
    }

    .nav-links {
      display: flex;
      align-items: center;
      gap: 2rem;
    }

    .nav-links a {
      font-weight: 500;
      color: var(--text-muted);
      font-size: 0.95rem;
      position: relative;
    }

    .nav-links a:hover, .nav-links a.active {
      color: var(--primary);
    }

    .nav-actions {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .user-dropdown {
      position: relative;
    }

    .user-pill {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      padding: 0.35rem 0.75rem 0.35rem 0.35rem;
      background: white;
      border: 1px solid var(--border-light);
      border-radius: var(--radius-full);
      cursor: pointer;
      box-shadow: var(--shadow-sm);
    }

    .avatar {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      object-fit: cover;
    }

    .user-name {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--text-main);
    }

    .dropdown-menu {
      position: absolute;
      right: 0;
      top: calc(100% + 8px);
      width: 200px;
      background: white;
      border-radius: var(--radius-md);
      box-shadow: var(--shadow-xl);
      border: 1px solid var(--border-light);
      padding: 0.5rem;
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      animation: fadeIn 0.2s ease;
    }

    .dropdown-menu a, .dropdown-menu button {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      padding: 0.6rem 0.8rem;
      font-size: 0.9rem;
      color: var(--text-main);
      border-radius: var(--radius-sm);
      width: 100%;
      border: none;
      background: transparent;
      cursor: pointer;
      text-align: left;
    }

    .dropdown-menu a:hover, .dropdown-menu button:hover {
      background: var(--bg-main);
      color: var(--primary);
    }

    .mobile-toggle {
      display: none;
      background: transparent;
      border: none;
      font-size: 1.3rem;
      color: var(--text-main);
      cursor: pointer;
    }

    .mobile-menu {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      padding: 1.5rem;
      background: white;
      border-top: 1px solid var(--border-light);
      box-shadow: var(--shadow-lg);
    }

    @media (max-width: 900px) {
      .nav-links { display: none; }
      .mobile-toggle { display: block; }
    }
  `]
})
export class NavbarComponent {
  isScrolled = signal(false);
  dropdownOpen = signal(false);
  mobileMenuOpen = signal(false);

  constructor(public authService: AuthService, private router: Router) {}

  @HostListener('window:scroll', [])
  onWindowScroll() {
    this.isScrolled.set(window.scrollY > 20);
  }

  toggleDropdown() {
    this.dropdownOpen.update(v => !v);
  }

  toggleMobileMenu() {
    this.mobileMenuOpen.update(v => !v);
  }

  getDashboardRoute(): string {
    const role = this.authService.getUserRole();
    if (role === 'doctor') return '/doctor/dashboard';
    if (role === 'admin') return '/admin/dashboard';
    return '/patient/dashboard';
  }

  logout() {
    this.authService.logout();
    this.dropdownOpen.set(false);
    this.mobileMenuOpen.set(false);
    this.router.navigate(['/']);
  }
}

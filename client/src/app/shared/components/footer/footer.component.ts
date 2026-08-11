import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <footer class="site-footer">
      <div class="container grid-4">
        <!-- Brand Info -->
        <div class="footer-col">
          <div class="brand-logo mb-3">
            <div class="logo-icon"><i class="fa-solid fa-heart-pulse"></i></div>
            <span class="brand-name">Medi<span class="brand-accent">Care</span></span>
          </div>
          <p class="footer-desc">
            Your all-in-one healthcare SaaS platform for instant doctor appointment booking, telemedicine, and health record management.
          </p>
          <div class="social-links mt-3">
            <a href="#"><i class="fa-brands fa-facebook"></i></a>
            <a href="#"><i class="fa-brands fa-twitter"></i></a>
            <a href="#"><i class="fa-brands fa-linkedin"></i></a>
            <a href="#"><i class="fa-brands fa-instagram"></i></a>
          </div>
        </div>

        <!-- Quick Links -->
        <div class="footer-col">
          <h4>Quick Links</h4>
          <ul class="footer-links">
            <li><a routerLink="/">Home</a></li>
            <li><a routerLink="/doctors">Find Doctors</a></li>
            <li><a routerLink="/#specializations">Specializations</a></li>
            <li><a routerLink="/#how-it-works">How It Works</a></li>
            <li><a routerLink="/auth/login">Login</a></li>
          </ul>
        </div>

        <!-- Specializations -->
        <div class="footer-col">
          <h4>Specializations</h4>
          <ul class="footer-links">
            <li><a routerLink="/doctors" [queryParams]="{specialization: '1'}">Cardiology</a></li>
            <li><a routerLink="/doctors" [queryParams]="{specialization: '2'}">Dermatology</a></li>
            <li><a routerLink="/doctors" [queryParams]="{specialization: '3'}">Neurology</a></li>
            <li><a routerLink="/doctors" [queryParams]="{specialization: '4'}">Orthopedics</a></li>
            <li><a routerLink="/doctors" [queryParams]="{specialization: '5'}">Pediatrics</a></li>
          </ul>
        </div>

        <!-- Contact Info -->
        <div class="footer-col">
          <h4>Contact Us</h4>
          <ul class="contact-info">
            <li><i class="fa-solid fa-location-dot"></i> 742 Evergreen Terrace, Medical Hub, NY</li>
            <li><i class="fa-solid fa-phone"></i> +1 800-555-MEDICARE</li>
            <li><i class="fa-solid fa-envelope"></i> support&#64;medicare.com</li>
            <li><i class="fa-solid fa-clock"></i> 24/7 Emergency Support Available</li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <div class="container flex-between">
          <p>© 2026 MediCare Inc. All rights reserved.</p>
          <div class="legal-links">
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
            <a href="#">HIPAA Compliance</a>
          </div>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .site-footer {
      background: var(--bg-dark);
      color: #94a3b8;
      padding-top: 4rem;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
    }

    .site-footer h4 {
      color: white;
      font-size: 1.1rem;
      margin-bottom: 1.25rem;
    }

    .brand-logo {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      font-size: 1.4rem;
      font-weight: 800;
      color: white;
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
    }

    .brand-accent { color: var(--secondary); }

    .footer-desc {
      font-size: 0.9rem;
      line-height: 1.6;
    }

    .social-links {
      display: flex;
      gap: 0.8rem;
    }

    .social-links a {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.08);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;
    }

    .social-links a:hover {
      background: var(--primary);
      transform: translateY(-2px);
    }

    .footer-links, .contact-info {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      font-size: 0.9rem;
    }

    .footer-links a {
      color: #94a3b8;
    }

    .footer-links a:hover {
      color: white;
      padding-left: 4px;
    }

    .contact-info li {
      display: flex;
      align-items: flex-start;
      gap: 0.75rem;
    }

    .contact-info i {
      color: var(--secondary);
      margin-top: 3px;
    }

    .footer-bottom {
      margin-top: 3rem;
      padding: 1.5rem 0;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      font-size: 0.85rem;
    }

    .flex-between {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .legal-links {
      display: flex;
      gap: 1.5rem;
    }

    .legal-links a {
      color: #94a3b8;
    }

    .mb-3 { margin-bottom: 1rem; }
    .mt-3 { margin-top: 1rem; }
  `]
})
export class FooterComponent {}

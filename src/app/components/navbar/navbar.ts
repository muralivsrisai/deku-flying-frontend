import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth';
import { FlightService } from '../../services/flight';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css'
})
export class NavbarComponent {
  auth = inject(AuthService);
  private router = inject(Router);
  flightService = inject(FlightService); 

  logout() {
  this.auth.logout();
  this.flightService.clearSelectedFlight();
  this.router.navigate(['/login']);
}

}

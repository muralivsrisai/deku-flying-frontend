import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { FlightService } from '../../services/flight';

@Component({
  selector: 'app-flight-search',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './flight-search.html',
  styleUrl: './flight-search.css'
})
export class FlightSearchComponent {
  auth = inject(AuthService);
  private flightService = inject(FlightService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  origin = '';
  destination = '';
  flights: any[] = [];
  searched = false;

  search() {
    this.flightService.searchFlights(this.origin, this.destination).subscribe({
      next: (res) => {
        this.flights = res;
        this.searched = true;
        this.cdr.detectChanges();
      },
      error: (err) => this.router.navigate(['/error'], { state: { msg: err.friendlyMessage } })
    });
  }

  book(flight: any) {
    this.flightService.selectFlight(flight);
    this.router.navigate(['/book-ticket']);
  }

  popularRoutes = [
  { origin: 'Mumbai', destination: 'Delhi' },
  { origin: 'Pune', destination: 'Bengaluru' },
  { origin: 'Delhi', destination: 'Goa' },
  { origin: 'Mumbai', destination: 'Hyderabad' }
];

destinationImages: Record<string, string> = {
  mumbai: 'assets/mumbai.jpg',
  delhi: 'assets/delhi.jpg',
  bengaluru: 'assets/bengaluru.jpg',
  bangalore: 'assets/bengaluru.jpg',
  goa: 'assets/goa.jpg',
  hyderabad: 'assets/hyderabad.jpg',
  pune: 'assets/pune.jpg',
  default: 'assets/hero-sky.jpg'
};

// Built-in aviation graphic if any city .jpg isn't saved in assets/ yet
fallbackSvg = "data:image/svg+xml;utf8,<svg xmlns='http://w3.org' viewBox='0 0 320 200'><defs><linearGradient id='sky' x1='0' y1='0' x2='1' y2='1'><stop offset='0%' stop-color='%230f4c81'/><stop offset='100%' stop-color='%230284c7'/></linearGradient></defs><rect width='320' height='200' fill='url(%23sky)'/><circle cx='255' cy='48' r='28' fill='%2338bdf8' opacity='0.35'/><path d='M0 155 Q95 120 185 148 T320 130 L320 200 L0 200 Z' fill='%230a365c' opacity='0.75'/></svg>";

getCityImage(city: string): string {
  const key = (city || '').trim().toLowerCase();
  return this.destinationImages[key] || this.destinationImages['default'];
}

onImgError(event: Event) {
  const img = event.target as HTMLImageElement;
  if (img.src !== this.fallbackSvg) {
    img.src = this.fallbackSvg;
  }
}

quickSearch(origin: string, destination: string) {
  this.origin = origin;
  this.destination = destination;
  this.search(); // Calls your existing search method
}

swapCities() {
  const temp = this.origin;
  this.origin = this.destination;
  this.destination = temp;
}



}

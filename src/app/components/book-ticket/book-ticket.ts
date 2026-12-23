import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { FlightService } from '../../services/flight';
import { PassengerService } from '../../services/passenger';
import { BookingService } from '../../services/booking';

@Component({
  selector: 'app-book-ticket',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './book-ticket.html',
  styleUrl: './book-ticket.css'
})
export class BookTicketComponent implements OnInit {
  auth = inject(AuthService);
  flightService = inject(FlightService);
  private passengerService = inject(PassengerService);
  private bookingService = inject(BookingService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  selectedFlight = this.flightService.selectedFlight();
  paymentMethod = 'Card';
  receipt: any = null;
  customerEmail = this.auth.currentUser()?.role === 'Customer' ? this.auth.currentUser().email : '';

  passenger = { fullName: '', age: 28, gender: 'Male', seatPreference: 'Window', phone: '' };

  ngOnInit() {
    if (!this.selectedFlight) {
      this.router.navigate(['/flights']);
    }
  }

  book() {
  if (!this.selectedFlight) return;
  const user = this.auth.currentUser();

  this.passengerService.addPassenger(this.passenger).subscribe({
    next: (p) => {
      const bookingPayload = {
        flightId: this.selectedFlight.id,
        flightNumber: this.selectedFlight.flightNumber,
        route: `${this.selectedFlight.origin} → ${this.selectedFlight.destination}`,
        departureTime: this.selectedFlight.departureTime,
        passengerId: p.id,
        passengerName: p.fullName,
        seatPreference: p.seatPreference,
        customerEmail: this.customerEmail,
        userId: user.id,
        agentId: user.role === 'Agent' ? user.id : null,
        amount: this.selectedFlight.price,
        paymentMethod: this.paymentMethod
      };

      this.bookingService.bookAndPay(bookingPayload).subscribe({
        next: (booking) => {
          this.receipt = { ...booking, paymentMethod: this.paymentMethod };
          this.flightService.clearSelectedFlight();
          this.cdr.detectChanges();
        },
        error: (err) => this.router.navigate(['/error'], { state: { msg: err.friendlyMessage } })
      });
    },
    error: (err) => this.router.navigate(['/error'], { state: { msg: err.friendlyMessage } })
  });
}
seatImages: Record<string, string> = {
  Window: 'assets/cabin-window.jpg',
  Aisle: 'assets/cabin-aisle.jpg',
  Middle: 'assets/cabin-middle.jpg'
};

cabinRows =null;

selectSeatPreference(pref: 'Window' | 'Aisle' | 'Middle') {
  this.passenger.seatPreference = pref;
}

getSeatImage(): string {
  return this.seatImages[this.passenger.seatPreference] || 'assets/cabin-window.jpg';
}


}

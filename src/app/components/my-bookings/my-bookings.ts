import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { BookingService } from '../../services/booking';
import { PassengerService } from '../../services/passenger';

@Component({
  selector: 'app-my-bookings',
  standalone: true,
  imports: [FormsModule, RouterLink, DatePipe, DecimalPipe],
  templateUrl: './my-bookings.html',
  styleUrl: './my-bookings.css'
})
export class MyBookingsComponent implements OnInit {
  auth = inject(AuthService);
  private bookingService = inject(BookingService);
  private passengerService = inject(PassengerService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  bookings: any[] = [];
  agents: any[] = [];
  syncing = true;
  selectedFilter: 'ALL' | 'Confirmed' | 'Cancelled' = 'ALL';

  flippedId: number | null = null;
  editingId: number | null = null;
  editForm = {
    passengerName: '',
    seatPreference: 'Window',
    customerEmail: ''
  };

  activeContact: { type: 'agent' | 'customer'; name: string; email: string; phone?: string } | null = null;
  contactBookingId: number | null = null;

  ngOnInit() {
    this.loadBookings();
    if (this.auth.currentUser()?.role === 'Customer') {
      this.loadAgents();
    }
  }

  loadBookings() {
    this.syncing = true;
    this.bookingService.getBookings().subscribe({
      next: (res) => {
        this.bookings = res;
        this.syncing = false;
        this.cdr.detectChanges();
      },
      error: (err) => this.router.navigate(['/error'], { state: { msg: err.friendlyMessage } })
    });
  }

  loadAgents() {
    this.auth.getAgents().subscribe({
      next: (res) => {
        this.agents = res;
        this.cdr.detectChanges();
      }
    });
  }

  get filteredBookings() {
    if (this.selectedFilter === 'ALL') return this.bookings;
    return this.bookings.filter(b => b.status === this.selectedFilter);
  }

  toggleFlip(id: number) {
    this.flippedId = this.flippedId === id ? null : id;
  }

  toggleContact(b: any) {
    if (this.contactBookingId === b.id) {
      this.contactBookingId = null;
      this.activeContact = null;
      return;
    }

    const role = this.auth.currentUser()?.role;

    if (role === 'Customer' && b.agentId) {
      this.auth.getUserContact(b.agentId).subscribe({
        next: (agent) => {
          this.activeContact = { type: 'agent', name: agent.fullName, email: agent.email };
          this.contactBookingId = b.id;
          this.cdr.detectChanges();
        },
        error: (err) => this.router.navigate(['/error'], { state: { msg: err.friendlyMessage } })
      });
    } else if (role === 'Agent') {
      this.passengerService.getPassengerById(b.passengerId).subscribe({
        next: (p) => {
          this.activeContact = {
            type: 'customer',
            name: b.passengerName,
            email: b.customerEmail,
            phone: p?.phone
          };
          this.contactBookingId = b.id;
          this.cdr.detectChanges();
        },
        error: () => {
          this.activeContact = { type: 'customer', name: b.passengerName, email: b.customerEmail };
          this.contactBookingId = b.id;
          this.cdr.detectChanges();
        }
      });
    }
  }

  startEdit(b: any) {
    this.editingId = b.id;
    this.flippedId = null;
    this.editForm = {
      passengerName: b.passengerName,
      seatPreference: b.seatPreference,
      customerEmail: b.customerEmail
    };
  }

  cancelEdit() {
    this.editingId = null;
  }

  saveEdit(b: any) {
    this.syncing = true;
    this.bookingService.updateBooking(b.id, this.editForm).subscribe({
      next: (updated) => {
        const index = this.bookings.findIndex(item => item.id === b.id);
        if (index !== -1) this.bookings[index] = updated;
        this.editingId = null;
        this.syncing = false;
        this.cdr.detectChanges();
      },
      error: (err) => this.router.navigate(['/error'], { state: { msg: err.friendlyMessage } })
    });
  }

  cancelBooking(b: any) {
    if (!confirm(`Cancel booking #${b.id} for ${b.passengerName}?`)) return;
    this.syncing = true;

    this.bookingService.cancelBooking(b.id).subscribe({
      next: () => {
        b.status = 'Cancelled';
        if (b.payment) b.payment.status = 'Refunded';
        this.syncing = false;
        this.cdr.detectChanges();
      },
      error: (err) => this.router.navigate(['/error'], { state: { msg: err.friendlyMessage } })
    });
  }
}

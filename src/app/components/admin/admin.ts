import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';
import { FlightService } from '../../services/flight';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [FormsModule, DatePipe],
  templateUrl: './admin.html',
  styleUrl: './admin.css'
})
export class AdminComponent implements OnInit {
  private auth = inject(AuthService);
  private flightService = inject(FlightService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  toast = '';
  agents: any[] = [];
  flights: any[] = [];
  editingFlightId: number | null = null;

  agent = { fullName: '', email: '', password: '' };
  flight = { flightNumber: '', origin: '', destination: '', departureTime: '', price: 4500, availableSeats: 60 };

  ngOnInit() {
    this.loadAgents();
    this.loadFlights();
  }

  loadAgents() {
    this.auth.getAgents().subscribe({
      next: (res) => {
        this.agents = res;
        this.cdr.detectChanges();
      },
      error: () => {}
    });
  }

  loadFlights() {
    this.flightService.getAllFlights().subscribe({
      next: (res) => {
        this.flights = res;
        this.cdr.detectChanges();
      },
      error: () => {}
    });
  }

  editFlight(item: any) {
    this.editingFlightId = item.id;
    this.flight = {
      flightNumber: item.flightNumber,
      origin: item.origin,
      destination: item.destination,
      departureTime: item.departureTime ? item.departureTime.slice(0, 16) : '',
      price: item.price,
      availableSeats: item.availableSeats
    };
    this.cdr.detectChanges();
  }

  cancelEdit(form?: NgForm) {
    this.editingFlightId = null;
    const defaults = { flightNumber: '', origin: '', destination: '', departureTime: '', price: 4500, availableSeats: 60 };
    form?.resetForm(defaults);
    this.flight = { ...defaults };
    this.cdr.detectChanges();
  }

  saveAgent(form?: NgForm) {
    const addedName = this.agent.fullName;
    this.auth.addAgent(this.agent).subscribe({
      next: () => {
        this.toast = `Agent ${addedName} added successfully.`;
        form?.resetForm({ fullName: '', email: '', password: '' });
        this.agent = { fullName: '', email: '', password: '' };
        this.loadAgents();
        this.cdr.detectChanges();
      },
      error: (err) => this.router.navigate(['/error'], { state: { msg: err.friendlyMessage } })
    });
  }

  saveFlight(form?: NgForm) {
    if (!this.flight.departureTime) return;

    const flightNum = this.flight.flightNumber;
    const payload = {
      ...this.flight,
      departureTime: this.flight.departureTime.length === 16
        ? `${this.flight.departureTime}:00`
        : this.flight.departureTime
    };

    if (this.editingFlightId !== null) {
      this.flightService.updateFlight(this.editingFlightId, { id: this.editingFlightId, ...payload }).subscribe({
        next: () => {
          this.toast = `Flight ${flightNum} updated successfully.`;
          this.cancelEdit(form);
          this.loadFlights();
        },
        error: (err) => this.router.navigate(['/error'], { state: { msg: err.friendlyMessage } })
      });
    } else {
      this.flightService.addFlight(payload).subscribe({
        next: () => {
          this.toast = `Flight ${flightNum} published successfully.`;
          this.cancelEdit(form);
          this.loadFlights();
        },
        error: (err) => this.router.navigate(['/error'], { state: { msg: err.friendlyMessage } })
      });
    }
  }
}

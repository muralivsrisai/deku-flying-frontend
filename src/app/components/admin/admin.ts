import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';
import { FlightService } from '../../services/flight';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [FormsModule],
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
  agent = { fullName: '', email: '', password: '' };
  flight = { flightNumber: '', origin: '', destination: '', departureTime: '', price: 4500, availableSeats: 60 };

  ngOnInit() {
    this.loadAgents();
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

    this.flightService.addFlight(payload).subscribe({
      next: () => {
        this.toast = `Flight ${flightNum} published successfully.`;
        form?.resetForm({ flightNumber: '', origin: '', destination: '', departureTime: '', price: 4500, availableSeats: 60 });
        this.flight = { flightNumber: '', origin: '', destination: '', departureTime: '', price: 4500, availableSeats: 60 };
        this.cdr.detectChanges();
      },
      error: (err) => this.router.navigate(['/error'], { state: { msg: err.friendlyMessage } })
    });
  }
}

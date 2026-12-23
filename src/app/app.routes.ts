import { CanActivateFn,Routes,Router } from '@angular/router';
import { LoginComponent } from './components/login/login';
import { AdminComponent } from './components/admin/admin';
import { FlightSearchComponent } from './components/flight-search/flight-search';
import { BookTicketComponent } from './components/book-ticket/book-ticket';
import { MyBookingsComponent } from './components/my-bookings/my-bookings';
import { CommonErrorComponent } from './components/common-error/common-error';
import { FlightService } from './services/flight';
import {  inject } from '@angular/core';

const flightSelectedGuard: CanActivateFn = () => {
  const flightService = inject(FlightService);
  const router = inject(Router);
  return flightService.selectedFlight() ? true : router.createUrlTree(['/flights']);
};

export const routes: Routes = [
  { path: '', redirectTo: 'flights', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'admin', component: AdminComponent },
  { path: 'flights', component: FlightSearchComponent },
  { path: 'book-ticket', component: BookTicketComponent,canActivate: [flightSelectedGuard] },
  { path: 'my-bookings', component: MyBookingsComponent },
  { path: 'error', component: CommonErrorComponent }
];

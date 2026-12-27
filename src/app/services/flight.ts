import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment.prod';

@Injectable({ providedIn: 'root' })
export class FlightService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/Flights`;

  selectedFlight = signal<any>(this.loadStoredFlight());

  private loadStoredFlight() {
    const raw = sessionStorage.getItem('ofm_selected_flight');
    return raw ? JSON.parse(raw) : null;
  }

  selectFlight(flight: any) {
    sessionStorage.setItem('ofm_selected_flight', JSON.stringify(flight));
    this.selectedFlight.set(flight);
  }

  clearSelectedFlight() {
    sessionStorage.removeItem('ofm_selected_flight');
    this.selectedFlight.set(null);
  }

  getAllFlights() {
    return this.http.get<any[]>(this.url);
  }

  getFlightById(id: number) {
    return this.http.get<any>(`${this.url}/${id}`);
  }

  searchFlights(origin: string, destination: string) {
    return this.http.get<any[]>(
      `${this.url}/search?origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}`
    );
  }

  addFlight(data: any) {
    return this.http.post(this.url, data);
  }

  updateFlight(id: number, data: any) {
    return this.http.put(`${this.url}/${id}`, data);
  }
}

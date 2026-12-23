import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment.prod';

@Injectable({ providedIn: 'root' })
export class BookingService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/Bookings`;

  bookAndPay(data: any) {
    return this.http.post<any>(this.url, data);
  }

  getBookings() {
    return this.http.get<any[]>(this.url);
  }

  updateBooking(id: number, data: { passengerName: string; seatPreference: string; customerEmail: string }) {
    return this.http.put<any>(`${this.url}/${id}`, data);
  }

  cancelBooking(id: number) {
    return this.http.delete<any>(`${this.url}/${id}/cancel`);
  }
}

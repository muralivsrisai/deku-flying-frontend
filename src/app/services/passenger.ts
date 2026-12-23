import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment.prod';

@Injectable({ providedIn: 'root' })
export class PassengerService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/Passengers`;

  addPassenger(data: any) {
    return this.http.post<any>(this.url, data);
  }

  getPassengers() {
    return this.http.get<any[]>(this.url);
  }

  getPassengerById(id: number) {
    return this.http.get<any>(`${this.url}/${id}`);
  }
}

import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/Identity`;

  currentUser = signal<any>(this.loadStoredUser());

  private loadStoredUser() {
    const raw = localStorage.getItem('ofm_user');
    return raw ? JSON.parse(raw) : null;
  }

  setUser(user: any) {
    localStorage.setItem('ofm_user', JSON.stringify(user));
    this.currentUser.set(user);
  }

  getUser() {
    return this.currentUser();
  }

  logout() {
    localStorage.removeItem('ofm_user');
    this.currentUser.set(null);
  }

  login(email: string, password: string) {
    return this.http.post<any>(
      `${this.url}/login?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`,
      {}
    );
  }

  register(data: { fullName: string; email: string; password: string }) {
    return this.http.post(`${this.url}/register`, data);
  }

  addAgent(data: { fullName: string; email: string; password: string }) {
    return this.http.post(`${this.url}/add-agent`, data);
  }

  getAgents() {
    return this.http.get<any[]>(`${this.url}/agents`);
  }

  getUserContact(id: number) {
    return this.http.get<any>(`${this.url}/users/${id}/contact`);
  }
}

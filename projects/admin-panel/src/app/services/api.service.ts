import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  private authHeaders(): HttpHeaders {
    const token = this.getToken();
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'x-auth-token': token || ''
    });
  }

  // Auth endpoints
  login(credentials: { email: string; password: string }): Observable<any> {
    return this.http.post(`${this.baseUrl}/auth/admin-login`, credentials);
  }

  register(userData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/auth/register`, userData);
  }

  getCurrentUser(): Observable<any> {
    return this.http.get(`${this.baseUrl}/auth/me`, {
      headers: this.authHeaders()
    });
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  setToken(token: string): void {
    localStorage.setItem('token', token);
  }

  removeToken(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
  }

  setCurrentUser(user: any): void {
    if (user === null || user === undefined) {
      localStorage.removeItem('currentUser');
      return;
    }
    localStorage.setItem('currentUser', JSON.stringify(user));
  }

  getCurrentUserData(): any {
    const user = localStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
  }

  // Admin endpoints
  getDashboardStats(): Observable<any> {
    return this.http.get(`${this.baseUrl}/admin/dashboard`, {
      headers: this.authHeaders()
    });
  }

  getUsers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/admin/users`, {
      headers: this.authHeaders()
    });
  }

  createUser(payload: {
    name: string;
    email: string;
    password: string;
    phone: string;
    role?: string;
    status?: string;
    contact?: string;
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/admin/users`, payload, {
      headers: this.authHeaders()
    });
  }

  updateUser(
    id: string,
    payload: {
      name?: string;
      email?: string;
      phone?: string;
      role?: string;
      status?: string;
      contact?: string;
    }
  ): Observable<any> {
    return this.http.put(`${this.baseUrl}/admin/users/${id}`, payload, {
      headers: this.authHeaders()
    });
  }

  deleteUser(id: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/admin/users/${id}`, {
      headers: this.authHeaders()
    });
  }

  updateUserStatus(id: string, status: string): Observable<any> {
    return this.http.patch(`${this.baseUrl}/admin/users/${id}/status`, 
      { status }, 
      { headers: this.authHeaders() }
    );
  }

  // Package endpoints
  getPackages(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/packages`);
  }

  getAdminPackages(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/packages/admin/all`, {
      headers: this.authHeaders()
    });
  }

  createPackage(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/packages`, payload, {
      headers: this.authHeaders()
    });
  }

  updatePackage(id: string, payload: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/packages/${id}`, payload, {
      headers: this.authHeaders()
    });
  }

  deletePackage(id: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/packages/${id}`, {
      headers: this.authHeaders()
    });
  }

  // Gallery endpoints
  getGallery(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/gallery`);
  }

  createGalleryImage(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/gallery`, payload, {
      headers: this.authHeaders()
    });
  }

  updateGalleryImage(id: string, payload: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/gallery/${id}`, payload, {
      headers: this.authHeaders()
    });
  }

  deleteGalleryImage(id: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/gallery/${id}`, {
      headers: this.authHeaders()
    });
  }

  // Contact endpoints
  getContacts(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/contact`, {
      headers: this.authHeaders()
    });
  }

  createContact(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/contact`, payload);
  }

  updateContact(id: string, payload: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/contact/${id}`, payload, {
      headers: this.authHeaders()
    });
  }

  updateContactStatus(id: string, status: string): Observable<any> {
    return this.http.patch(
      `${this.baseUrl}/contact/${id}/status`,
      { status },
      { headers: this.authHeaders() }
    );
  }

  deleteContact(id: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/contact/${id}`, {
      headers: this.authHeaders()
    });
  }

  // Booking endpoints
  getBookings(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/bookings`, {
      headers: this.authHeaders()
    });
  }

  updateBooking(id: string, payload: any): Observable<any> {
    return this.http.patch(`${this.baseUrl}/bookings/${id}`, payload, {
      headers: this.authHeaders()
    });
  }

  deleteBooking(id: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/bookings/${id}`, {
      headers: this.authHeaders()
    });
  }

  // Reviews moderation endpoints (admin)
  getReviews(status?: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/reviews/admin`, {
      headers: this.authHeaders(),
      params: status ? { status } : undefined
    });
  }

  updateReviewStatus(id: string, status: 'pending' | 'approved' | 'blocked'): Observable<any> {
    return this.http.patch(`${this.baseUrl}/reviews/${id}/status`, { status }, {
      headers: this.authHeaders()
    });
  }

  deleteReview(id: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/reviews/${id}`, {
      headers: this.authHeaders()
    });
  }

  // Payment endpoints
  getPayments(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/payments`, {
      headers: this.authHeaders()
    });
  }

  getPaymentByBookingId(bookingId: string): Observable<any> {
    return this.http.get<any[]>(`${this.baseUrl}/payments/booking/${bookingId}`, {
      headers: this.authHeaders()
    });
  }
}

import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Package } from '../models/package';
import { User } from '../models/user';
import { Booking } from '../models/booking';
import { PLATFORM_ID, Inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private baseUrl = environment.apiUrl;

  private getApiOrigin(): string {
    return this.baseUrl.replace(/\/?api\/?$/, '');
  }

  private resolveImageUrl(value: string | undefined | null): string {
    if (!value) return '';
    const trimmed = value.trim();
    if (!trimmed) return '';
    if (/^https?:\/\//i.test(trimmed)) return trimmed;

    const origin = this.getApiOrigin();
    if (trimmed.startsWith('/')) return `${origin}${trimmed}`;
    return `${origin}/${trimmed}`;
  }

  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  // Auth endpoints
  login(credentials: { email: string; password: string }): Observable<any> {
    return this.http.post(`${this.baseUrl}/auth/login`, credentials);
  }

  userLogin(credentials: { mobile: string; password: string }): Observable<any> {
    return this.http.post(`${this.baseUrl}/auth/user-login`, credentials);
  }

  register(userData: User): Observable<any> {
    return this.http.post(`${this.baseUrl}/auth/register`, userData);
  }

  sendOTP(mobile: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/auth/send-otp`, { mobile });
  }

  verifyOTPAndCreateAccount(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/auth/verify-otp`, data);
  }

  getCurrentUser(): Observable<any> {
    return this.http.get(`${this.baseUrl}/auth/me`, {
      headers: this.getAuthHeaders()
    });
  }

  updateProfile(userData: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/auth/profile`, userData, {
      headers: this.getAuthHeaders()
    });
  }

  getToken(): string | null {
    if (isPlatformBrowser(this.platformId)) {
      return localStorage.getItem('token');
    }
    return null;
  }

  setToken(token: string): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('token', token);
    }
  }

  setUserToken(token: string): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('userToken', token);
    }
  }

  getUserToken(): string | null {
    if (isPlatformBrowser(this.platformId)) {
      return localStorage.getItem('userToken');
    }
    return null;
  }

  removeToken(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('token');
      localStorage.removeItem('userToken');
      localStorage.removeItem('currentUser');
    }
  }

  setCurrentUser(user: any): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('currentUser', JSON.stringify(user));
    }
  }

  getCurrentUserData(): any {
    if (isPlatformBrowser(this.platformId)) {
      const user = localStorage.getItem('currentUser');
      return user ? JSON.parse(user) : null;
    }
    return null;
  }

  isAuthenticated(): boolean {
    return !!(this.getToken() || this.getUserToken());
  }

  getAuthHeaders(): HttpHeaders {
    const token = this.getToken() || this.getUserToken();
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'x-auth-token': token || ''
    });
  }

  // Package endpoints
  getPackages(search?: string): Observable<Package[]> {
    const trimmedSearch = (search || '').trim();
    let url = `${this.baseUrl}/packages`;
    
    // Add search parameter if provided
    if (trimmedSearch) {
      url += `?search=${encodeURIComponent(trimmedSearch)}`;
    }

    return this.http.get<any>(url).pipe(
      map((response) => {
        console.log('API Response for packages:', response); // Debug log
        // Handle different response formats
        let packages = [];
        if (Array.isArray(response)) {
          packages = response;
        } else if (response?.packages && Array.isArray(response.packages)) {
          packages = response.packages;
        } else if (response?.success && response?.packages) {
          packages = response.packages;
        }
        
        return packages.map((p: any) => ({
          ...p,
          image: this.resolveImageUrl(p?.image || p?.imageUrl || p?.url)
        }));
      })
    );
  }

  getPackage(id: string): Observable<Package> {
    return this.http.get<Package>(`${this.baseUrl}/packages/${id}`).pipe(
      map((p: any) => ({
        ...p,
        image: this.resolveImageUrl(p?.image)
      }))
    );
  }

  createPackage(packageData: Package): Observable<Package> {
    return this.http.post<Package>(`${this.baseUrl}/packages`, packageData, {
      headers: this.getAuthHeaders()
    });
  }

  updatePackage(id: string, packageData: Package): Observable<Package> {
    return this.http.put<Package>(`${this.baseUrl}/packages/${id}`, packageData, {
      headers: this.getAuthHeaders()
    });
  }

  deletePackage(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/packages/${id}`, {
      headers: this.getAuthHeaders()
    });
  }

  // Booking endpoints
  createBooking(bookingData: Booking): Observable<Booking> {
    return this.http.post<Booking>(`${this.baseUrl}/bookings`, bookingData, {
      headers: this.getAuthHeaders()
    });
  }

  createPublicBooking(bookingData: any): Observable<any> {
    const token = this.getToken() || this.getUserToken();
    if (token) {
      return this.http.post(`${this.baseUrl}/bookings/public`, bookingData, {
        headers: this.getAuthHeaders()
      });
    }
    return this.http.post(`${this.baseUrl}/bookings/public`, bookingData);
  }

  getUserBookings(userId: string): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${this.baseUrl}/bookings/user/${userId}`, {
      headers: this.getAuthHeaders()
    });
  }

  getMyBookings(): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${this.baseUrl}/bookings/me`, {
      headers: this.getAuthHeaders()
    });
  }

  linkMyBookings(): Observable<any> {
    return this.http.post(`${this.baseUrl}/bookings/link-mine`, {}, {
      headers: this.getAuthHeaders()
    });
  }

  getAllBookings(): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${this.baseUrl}/bookings`, {
      headers: this.getAuthHeaders()
    });
  }

  updateBookingStatus(id: string, status: string): Observable<Booking> {
    return this.http.patch<Booking>(`${this.baseUrl}/bookings/${id}/status`, 
      { status }, 
      { headers: this.getAuthHeaders() }
    );
  }

  // Reviews endpoints
  createReview(payload: { packageId: string; bookingId?: string; rating: number; comment?: string }): Observable<any> {
    return this.http.post(`${this.baseUrl}/reviews`, payload, {
      headers: this.getAuthHeaders()
    });
  }

  getMyReviews(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/reviews/me`, {
      headers: this.getAuthHeaders()
    });
  }

  getApprovedPackageReviews(packageId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/reviews/package/${packageId}`);
  }

  // Contact endpoint
  sendContactMessage(messageData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/contact`, messageData);
  }

  // Gallery endpoint
  getGalleryImages(tourType?: string): Observable<any[]> {
    let url = `${this.baseUrl}/gallery`;
    if (tourType) {
      url += `?tour_type=${encodeURIComponent(tourType)}`;
    }
    return this.http.get<any[]>(url).pipe(
      map((images) =>
        (images || []).map((img: any) => {
          const url = this.resolveImageUrl(img?.image || img?.imageUrl || img?.url);
          return {
            ...img,
            image: url,
            imageUrl: img?.imageUrl || img?.image || url,
            url
          };
        })
      )
    );
  }

  deleteGalleryImage(id: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/gallery/${id}`, {
      headers: this.getAuthHeaders()
    });
  }

  getUsers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/admin/users`, {
      headers: this.getAuthHeaders()
    });
  }

  deleteUser(id: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/admin/users/${id}`, {
      headers: this.getAuthHeaders()
    });
  }

  updateUserStatus(id: string, status: string): Observable<any> {
    return this.http.patch(`${this.baseUrl}/admin/users/${id}/status`, { status }, {
      headers: this.getAuthHeaders()
    });
  }

  // Payment endpoints
  createPayment(paymentData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/payments`, paymentData);
  }

  getPaymentById(paymentId: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/payments/${paymentId}`);
  }

  getPaymentsByUserId(userId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/payments/user/${userId}`);
  }

  updatePaymentStatus(paymentId: string, status: string): Observable<any> {
    return this.http.patch(`${this.baseUrl}/payments/${paymentId}`, { paymentStatus: status });
  }

  // Payment webhook endpoint
  createPaymentWebhook(webhookData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/payments/webhook`, webhookData);
  }
}

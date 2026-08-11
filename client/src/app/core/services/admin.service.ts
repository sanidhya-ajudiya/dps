import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private apiUrl = 'http://localhost:5000/api/admin';

  constructor(private http: HttpClient) {}

  private getHeaders() {
    const token = localStorage.getItem('medicare_token');
    return {
      headers: new HttpHeaders({
        'Authorization': token ? `Bearer ${token}` : ''
      })
    };
  }

  getAnalytics(): Observable<any> {
    return this.http.get(`${this.apiUrl}/analytics`, this.getHeaders());
  }

  approveDoctor(doctorId: number, status: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/doctors/${doctorId}/approve`, { status }, this.getHeaders());
  }

  createSpecialization(data: { name: string; description: string; image?: string; icon?: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/specializations`, data, this.getHeaders());
  }

  deleteSpecialization(specId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/specializations/${specId}`, this.getHeaders());
  }

  updateUserStatus(userId: number, status: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/users/${userId}/status`, { status }, this.getHeaders());
  }

  deleteUser(userId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/users/${userId}`, this.getHeaders());
  }
}

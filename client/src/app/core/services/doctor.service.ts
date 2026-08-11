import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Doctor, Specialization } from '../models/models';

@Injectable({
  providedIn: 'root'
})
export class DoctorService {
  private apiUrl = 'http://localhost:5000/api/doctors';

  constructor(private http: HttpClient) {}

  getDoctors(filters?: any): Observable<{ success: boolean; count: number; doctors: Doctor[] }> {
    let params = new HttpParams();
    if (filters) {
      Object.keys(filters).forEach(key => {
        if (filters[key] !== null && filters[key] !== undefined && filters[key] !== '') {
          params = params.set(key, filters[key]);
        }
      });
    }
    return this.http.get<{ success: boolean; count: number; doctors: Doctor[] }>(this.apiUrl, { params });
  }

  getDoctorById(id: number): Observable<{ success: boolean; doctor: Doctor }> {
    return this.http.get<{ success: boolean; doctor: Doctor }>(`${this.apiUrl}/${id}`);
  }

  getSpecializations(): Observable<{ success: boolean; specializations: Specialization[] }> {
    return this.http.get<{ success: boolean; specializations: Specialization[] }>(`${this.apiUrl}/specializations`);
  }

  generateSlots(doctorId: number, data: { date: string; startTime: string; endTime: string; slotDuration: number }): Observable<any> {
    return this.http.post(`${this.apiUrl}/${doctorId}/slots`, data);
  }
}

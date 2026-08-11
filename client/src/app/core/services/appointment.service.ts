import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Appointment } from '../models/models';

@Injectable({
  providedIn: 'root'
})
export class AppointmentService {
  private apiUrl = 'http://localhost:5000/api/appointments';

  constructor(private http: HttpClient) {}

  createAppointment(data: any): Observable<any> {
    return this.http.post(this.apiUrl, data);
  }

  getAppointments(query?: { patient_id?: number; doctor_id?: number; status?: string }): Observable<{ success: boolean; count: number; appointments: Appointment[] }> {
    let params = new HttpParams();
    if (query) {
      if (query.patient_id) params = params.set('patient_id', query.patient_id);
      if (query.doctor_id) params = params.set('doctor_id', query.doctor_id);
      if (query.status) params = params.set('status', query.status);
    }
    return this.http.get<{ success: boolean; count: number; appointments: Appointment[] }>(this.apiUrl, { params });
  }

  updateStatus(appointmentId: number, status: string, notes?: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/${appointmentId}/status`, { status, notes });
  }

  reschedule(appointmentId: number, appointment_date: string, appointment_time: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/${appointmentId}/reschedule`, { appointment_date, appointment_time });
  }

  processPayment(data: { appointment_id: number; patient_id: number; amount: number; payment_method?: string }): Observable<any> {
    return this.http.post('http://localhost:5000/api/payments/process', data);
  }
}

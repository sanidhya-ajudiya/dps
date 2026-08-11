export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: 'patient' | 'doctor' | 'admin';
  profile_image?: string;
  status: 'active' | 'inactive' | 'pending' | 'suspended';
  doctor_id?: number;
  patient_id?: number;
  approval_status?: string;
}

export interface Specialization {
  id: number;
  name: string;
  description: string;
  image?: string;
  icon?: string;
}

export interface Doctor {
  id: number;
  user_id: number;
  specialization_id: number;
  name?: string;
  email?: string;
  phone?: string;
  profile_image?: string;
  specialization_name?: string;
  qualification: string;
  experience: number;
  license_number: string;
  consultation_fee: number;
  hospital: string;
  address: string;
  bio: string;
  rating: number;
  status: 'pending' | 'approved' | 'rejected';
  languages?: string[];
  education?: string[];
  services?: string[];
  slots?: AppointmentSlot[];
  reviews?: Review[];
}

export interface Patient {
  id: number;
  user_id: number;
  name?: string;
  email?: string;
  phone?: string;
  profile_image?: string;
  date_of_birth?: string;
  gender?: string;
  address?: string;
  blood_group?: string;
  emergency_contact?: string;
}

export interface AppointmentSlot {
  id: number;
  doctor_id: number;
  appointment_date: string;
  start_time: string;
  end_time: string;
  status: 'available' | 'booked' | 'blocked';
}

export interface Appointment {
  id: number;
  patient_id: number;
  doctor_id: number;
  slot_id?: number;
  patient_name?: string;
  patient_email?: string;
  patient_phone?: string;
  doctor_name?: string;
  doctor_image?: string;
  specialization_name?: string;
  hospital?: string;
  appointment_date: string;
  appointment_time: string;
  symptoms?: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'rejected';
  consultation_fee: number;
  notes?: string;
  created_at?: string;
}

export interface Review {
  id: number;
  patient_id: number;
  doctor_id: number;
  rating: number;
  comment: string;
  created_at?: string;
}

export interface AppNotification {
  id: number;
  user_id: number;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'danger';
  is_read: boolean;
  created_at?: string;
}
